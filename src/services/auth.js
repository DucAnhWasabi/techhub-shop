const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { normalizeEmail, validEmail } = require('./validation');
const { sendPasswordReset, sendPasswordSetup } = require('./mailer');

async function authenticate(email, password) {
  const normalized = normalizeEmail(email);
  if (!validEmail(normalized) || typeof password !== 'string') return null;
  const { rows } = await db.query(
    'SELECT id,email,full_name,password_hash,role,is_banned,loyalty_balance FROM users WHERE email=$1', [normalized]
  );
  if (!rows.length || !rows[0].password_hash) return null;
  if (rows[0].is_banned) {
    throw Object.assign(new Error('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.'), { status: 403, code: 'ACCOUNT_BANNED' });
  }
  if (!await bcrypt.compare(password, rows[0].password_hash)) return null;
  const { password_hash, ...user } = rows[0];
  return user;
}

async function changePassword(userId, currentPassword, newPassword) {
  if (typeof newPassword !== 'string' || newPassword.length < 10 || newPassword.length > 128) {
    throw Object.assign(new Error('Mật khẩu mới cần từ 10 đến 128 ký tự.'), { status: 400 });
  }
  const { rows } = await db.query('SELECT password_hash FROM users WHERE id=$1', [userId]);
  if (!rows.length) throw Object.assign(new Error('Không tìm thấy tài khoản.'), { status: 404 });
  if (!rows[0].password_hash || typeof currentPassword !== 'string' ||
      !await bcrypt.compare(currentPassword, rows[0].password_hash)) {
    throw Object.assign(new Error('Mật khẩu hiện tại không chính xác.'), { status: 400 });
  }
  const hash = await bcrypt.hash(newPassword, 12);
  await db.query('UPDATE users SET password_hash=$2,updated_at=NOW() WHERE id=$1', [userId, hash]);
  await db.query('UPDATE password_reset_tokens SET used_at=NOW() WHERE user_id=$1 AND used_at IS NULL', [userId]);
}

async function requestPasswordReset(email) {
  const normalized = normalizeEmail(email);
  if (!validEmail(normalized)) return;
  const { rows } = await db.query('SELECT id,email FROM users WHERE email=$1 AND is_banned=FALSE', [normalized]);
  if (!rows.length) return;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const code = Array.from({ length: 8 }, () => alphabet[crypto.randomInt(alphabet.length)]).join('');
  const codeHash = crypto.createHash('sha256').update(code).digest('hex');
  await db.query('DELETE FROM password_reset_tokens WHERE user_id=$1 AND used_at IS NULL', [rows[0].id]);
  await db.query(
    `INSERT INTO password_reset_tokens(user_id,token_hash,expires_at)
     VALUES($1,$2,NOW() + INTERVAL '30 minutes')`, [rows[0].id, codeHash]
  );
  await sendPasswordReset(rows[0].email, code);
}

async function requestPasswordSetup(email) {
  const normalized = normalizeEmail(email);
  if (!validEmail(normalized)) return;
  const { rows } = await db.query(
    'SELECT id,email FROM users WHERE email=$1 AND is_banned=FALSE AND password_hash IS NULL', [normalized]
  );
  if (!rows.length) return;
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  await db.query('DELETE FROM password_reset_tokens WHERE user_id=$1 AND used_at IS NULL', [rows[0].id]);
  await db.query(
    `INSERT INTO password_reset_tokens(user_id,token_hash,expires_at)
     VALUES($1,$2,NOW() + INTERVAL '30 minutes')`, [rows[0].id, tokenHash]
  );
  await sendPasswordSetup(rows[0].email, token);
}

async function setPasswordWithToken(token, password, confirmPassword) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{40,50}$/.test(token)) {
    throw Object.assign(new Error('Liên kết tạo mật khẩu không hợp lệ hoặc đã hết hạn.'), { status: 400 });
  }
  if (typeof password !== 'string' || password.length < 10 || password.length > 128 || password !== confirmPassword) {
    throw Object.assign(new Error('Mật khẩu phải dài 10–128 ký tự và hai ô nhập phải khớp nhau.'), { status: 400 });
  }
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query(
      `SELECT t.id,t.user_id,u.email,u.full_name,u.role,u.loyalty_balance FROM password_reset_tokens t
       JOIN users u ON u.id=t.user_id
       WHERE t.token_hash=$1 AND t.used_at IS NULL AND t.expires_at>NOW()
         AND u.is_banned=FALSE AND u.password_hash IS NULL
       FOR UPDATE OF t`, [tokenHash]
    );
    if (!found.rowCount) throw Object.assign(new Error('Liên kết tạo mật khẩu không hợp lệ hoặc đã hết hạn.'), { status: 400 });
    const hash = await bcrypt.hash(password, 12);
    const updated = await client.query(
      'UPDATE users SET password_hash=$2,updated_at=NOW() WHERE id=$1 AND password_hash IS NULL RETURNING id,email,full_name,role,loyalty_balance',
      [found.rows[0].user_id, hash]
    );
    if (!updated.rowCount) throw Object.assign(new Error('Tài khoản đã có mật khẩu. Hãy đăng nhập.'), { status: 409 });
    await client.query('UPDATE password_reset_tokens SET used_at=NOW() WHERE user_id=$1 AND used_at IS NULL', [found.rows[0].user_id]);
    await client.query('COMMIT');
    return updated.rows[0];
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

async function resetPassword(email, code, newPassword) {
  const normalizedEmail = normalizeEmail(email);
  if (!validEmail(normalizedEmail) || typeof code !== 'string' || !/^[A-Z0-9]{8}$/i.test(code)) {
    throw Object.assign(new Error('Email hoặc mã xác minh không hợp lệ hay đã hết hạn.'), { status: 400 });
  }
  if (typeof newPassword !== 'string' || newPassword.length < 10 || newPassword.length > 128) {
    throw Object.assign(new Error('Mật khẩu mới cần từ 10 đến 128 ký tự.'), { status: 400 });
  }
  const codeHash = crypto.createHash('sha256').update(code.toUpperCase()).digest('hex');
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query(
      `SELECT t.id,t.user_id FROM password_reset_tokens t
       JOIN users u ON u.id=t.user_id
       WHERE u.email=$1 AND t.token_hash=$2 AND t.used_at IS NULL AND t.expires_at>NOW()
         AND u.is_banned=FALSE
       FOR UPDATE OF t`, [normalizedEmail, codeHash]
    );
    if (!found.rowCount) throw Object.assign(new Error('Email hoặc mã xác minh không hợp lệ hay đã hết hạn.'), { status: 400 });
    const hash = await bcrypt.hash(newPassword, 12);
    await client.query('UPDATE users SET password_hash=$2,updated_at=NOW() WHERE id=$1', [found.rows[0].user_id, hash]);
    await client.query('UPDATE password_reset_tokens SET used_at=NOW() WHERE user_id=$1 AND used_at IS NULL', [found.rows[0].user_id]);
    await client.query('COMMIT');
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

module.exports = { authenticate, changePassword, requestPasswordReset, requestPasswordSetup, resetPassword, setPasswordWithToken };
