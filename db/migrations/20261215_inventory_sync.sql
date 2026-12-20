-- La Posta inventory synchronization alignment (2026-12-15)
-- Safe to run more than once. Staging only until release approval.
ALTER TABLE inventory_movements ADD COLUMN IF NOT EXISTS ref_sale_id BIGINT;
CREATE INDEX IF NOT EXISTS inventory_movements_sale_ref_idx ON inventory_movements(business_id, ref_sale_id);
CREATE INDEX IF NOT EXISTS inventory_movements_order_ref_idx ON inventory_movements(business_id, ref_order_id);
