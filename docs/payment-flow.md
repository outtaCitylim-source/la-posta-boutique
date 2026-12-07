# Payment Flow (payment-ready, not payment-live)
States kept distinct: recorded / pending / succeeded / failed / refunded /
voided (+ pay_in_store for reserves). Manually recorded card tender is NEVER
labeled paid. Secrets server-side only; webhooks signature-verified;
idempotency keys on every sale command; duplicate tap/retry/webhook cannot
double-charge or double-decrement.
Today: Stripe/Square/Clover all not_connected (verified Dec 3 live read).
Go-live requires: Dana-owned Stripe account, real location, supported reader
or tap-to-pay device, $1 live test + refund test, owner approval.
Never store raw card numbers.
