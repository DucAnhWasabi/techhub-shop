require('dotenv').config();
const db = require('../src/config/db');

async function migrate() {
  console.log('Running migrations for existing databases...');
  
  // Migration 1: Add password reset tokens table
  await db.query(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS password_reset_user_idx
      ON password_reset_tokens(user_id, expires_at DESC);
  `);
  console.log('✓ Password reset tokens table');
  
  // Migration 2: Add missing indexes
  await db.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS one_default_address_per_user
      ON addresses(user_id) WHERE is_default = TRUE;
    CREATE INDEX IF NOT EXISTS reviews_product_recent_idx ON reviews(product_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS ratings_product_idx ON ratings(product_id, stars);
    CREATE UNIQUE INDEX IF NOT EXISTS one_cart_per_user ON carts(user_id) WHERE user_id IS NOT NULL;
  `);
  console.log('✓ Indexes added');
  
  // Migration 3: Add cost tracking columns
  await db.query(`
    ALTER TABLE variants ADD COLUMN IF NOT EXISTS cost_vnd BIGINT NOT NULL DEFAULT 0 CHECK (cost_vnd >= 0);
    ALTER TABLE order_items ADD COLUMN IF NOT EXISTS unit_cost_vnd BIGINT NOT NULL DEFAULT 0 CHECK (unit_cost_vnd >= 0);
  `);
  console.log('✓ Cost tracking columns');
  
  // Migration 4: Add payment method columns
  await db.query(`
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'cod';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_reference TEXT;
  `);
  console.log('✓ Payment method columns');
  
  // Migration 5: Add unique constraint to prevent one user from using same discount code multiple times
  try {
    await db.query(`
      ALTER TABLE discount_redemptions 
      ADD CONSTRAINT discount_redemptions_discount_user_unique 
      UNIQUE (discount_id, user_id);
    `);
    console.log('✓ One discount per user constraint');
  } catch (error) {
    if (error.code === '42P07' || error.message.includes('already exists')) {
      console.log('✓ One discount per user constraint (already exists)');
    } else {
      throw error;
    }
  }
  
  console.log('\n✅ All migrations completed successfully.');
  await db.end();
}

migrate().catch(async (error) => {
  console.error('\n❌ Migration failed:', error.message);
  await db.end();
  process.exit(1);
});