-- Migration: Add constraint to prevent one user from using same discount code multiple times
-- Date: 2024

-- Add unique constraint on (discount_id, user_id) to discount_redemptions table
-- This ensures one user can only use each discount code once

ALTER TABLE discount_redemptions 
ADD CONSTRAINT discount_redemptions_discount_user_unique 
UNIQUE (discount_id, user_id);
