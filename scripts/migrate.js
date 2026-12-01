require('dotenv').config();
const db = require('../src/config/db');

async function migrate() {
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
    CREATE UNIQUE INDEX IF NOT EXISTS one_default_address_per_user
      ON addresses(user_id) WHERE is_default = TRUE;
    CREATE INDEX IF NOT EXISTS reviews_product_recent_idx ON reviews(product_id,created_at DESC);
    CREATE INDEX IF NOT EXISTS ratings_product_idx ON ratings(product_id,stars);
    CREATE UNIQUE INDEX IF NOT EXISTS one_cart_per_user ON carts(user_id) WHERE user_id IS NOT NULL;
    ALTER TABLE variants ADD COLUMN IF NOT EXISTS cost_vnd BIGINT NOT NULL DEFAULT 0 CHECK (cost_vnd >= 0);
    ALTER TABLE order_items ADD COLUMN IF NOT EXISTS unit_cost_vnd BIGINT NOT NULL DEFAULT 0 CHECK (unit_cost_vnd >= 0);
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'cod';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_reference TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS confirmation_email_sent_at TIMESTAMPTZ;
    CREATE TABLE IF NOT EXISTS payment_intents (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(), order_number TEXT NOT NULL UNIQUE,
      user_id UUID NOT NULL REFERENCES users(id), cart_id UUID REFERENCES carts(id) ON DELETE SET NULL,
      email TEXT NOT NULL, recipient_name TEXT NOT NULL, shipping_address_snapshot JSONB NOT NULL,
      subtotal_vnd BIGINT NOT NULL, discount_vnd BIGINT NOT NULL DEFAULT 0,
      loyalty_redeemed_vnd BIGINT NOT NULL DEFAULT 0, tax_vnd BIGINT NOT NULL DEFAULT 0,
      shipping_fee_vnd BIGINT NOT NULL DEFAULT 0, total_vnd BIGINT NOT NULL,
      discount_id UUID REFERENCES discounts(id) ON DELETE SET NULL,
      points_reserved INTEGER NOT NULL DEFAULT 0 CHECK (points_reserved >= 0),
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','expired')),
      payment_reference TEXT, failure_code TEXT, order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
      expires_at TIMESTAMPTZ NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS payment_intents_pending_expiry_idx ON payment_intents(expires_at) WHERE status='pending';
    CREATE TABLE IF NOT EXISTS payment_intent_items (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(), intent_id UUID NOT NULL REFERENCES payment_intents(id) ON DELETE CASCADE,
      cart_item_id UUID, variant_id UUID REFERENCES variants(id) ON DELETE SET NULL,
      sku_snapshot TEXT NOT NULL, product_name_snapshot TEXT NOT NULL, variant_name_snapshot TEXT NOT NULL,
      unit_price_vnd BIGINT NOT NULL, unit_cost_vnd BIGINT NOT NULL DEFAULT 0,
      quantity INTEGER NOT NULL CHECK (quantity > 0), line_total_vnd BIGINT NOT NULL
    );
  `);
  console.log('Migration hoàn tất.');
  await db.end();
}

migrate().catch(async (error) => {
  console.error('Migration thất bại:', error.message);
  await db.end();
  process.exit(1);
});
