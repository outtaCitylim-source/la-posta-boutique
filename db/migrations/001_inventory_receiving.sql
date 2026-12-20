-- Apply only after backing up and verifying the target database. Historical
-- adjustment/correction rows are intentionally left unchanged.
BEGIN;

DO $$
DECLARE
  constraint_name text;
  constraint_count integer;
  constraint_definition text;
BEGIN
  SELECT count(*), min(c.conname), min(pg_get_constraintdef(c.oid))
    INTO constraint_count, constraint_name, constraint_definition
    FROM pg_constraint c
    WHERE c.conrelid = 'public.inventory_movements'::regclass
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ~ '\mkind\M';
  IF constraint_count <> 1 THEN
    RAISE EXCEPTION 'Expected exactly one inventory movement kind check, found %', constraint_count;
  END IF;
  IF constraint_definition NOT IN (
    $check$CHECK ((kind = ANY (ARRAY['opening'::text, 'sale'::text, 'return'::text, 'adjustment'::text, 'damage'::text, 'correction'::text, 'hold'::text, 'hold_release'::text])))$check$,
    $check$CHECK ((kind = ANY (ARRAY['opening'::text, 'sale'::text, 'return'::text, 'receiving'::text, 'adjustment'::text, 'damage'::text, 'correction'::text, 'recount'::text, 'hold'::text, 'hold_release'::text])))$check$
  ) THEN
    RAISE EXCEPTION 'Unexpected inventory movement kind check; inspect it before migrating';
  END IF;
  EXECUTE format('ALTER TABLE public.inventory_movements DROP CONSTRAINT %I', constraint_name);
END $$;

ALTER TABLE public.inventory_movements
  ADD CONSTRAINT inventory_movements_kind_check
  CHECK (kind IN ('opening','sale','return','receiving','adjustment','damage','correction','recount','hold','hold_release'));

ALTER TABLE public.inventory_movements ADD COLUMN IF NOT EXISTS idempotency_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS inventory_movements_business_idempotency_key_idx
  ON public.inventory_movements (business_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

DO $$
BEGIN
  IF pg_get_indexdef('public.inventory_movements_business_idempotency_key_idx'::regclass) <>
    'CREATE UNIQUE INDEX inventory_movements_business_idempotency_key_idx ON public.inventory_movements USING btree (business_id, idempotency_key) WHERE (idempotency_key IS NOT NULL)' THEN
    RAISE EXCEPTION 'Unexpected inventory idempotency index; inspect it before migrating';
  END IF;
END $$;

COMMIT;
