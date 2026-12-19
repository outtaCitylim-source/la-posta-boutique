# App Architecture (P0)
One backend + one canonical database. Every business-owned row has
business_id (La Posta is business #1; SaaS layer itself is post-P0).
Kernel: products/variants (stable IDs), inventory_movements ledger,
orders (price+tax snapshotted per line), payments/refunds, customers+consent,
loyalty, receipts, media, approvals, audit events. Money in integer cents;
Texas tax to third decimal, rounded to cents; rate copied onto each order.
Adapters: Stripe (server-side only), cash, check, external-terminal-recorded.
Modules (post-P0 unless noted): AI intake, Faire, gift cards, Books exports.
Config versioned/auditable. Skin never changes financial behavior.
Mobile: Expo React Native + TypeScript, one codebase iOS/Android.
Offline P0: cash/check queue design only — full sync is post-P0; no offline
card acceptance.
