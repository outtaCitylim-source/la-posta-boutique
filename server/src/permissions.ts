export type Role = "owner"|"staff"|"consultant_admin"|"customer"|"guest";
const STAFF_ACTIONS = new Set(["register_sale","void_sale","refund_sale","closeout","manage_products","manage_people"]);
const OWNER_ONLY = new Set(["manage_staff","change_tax","change_prices_bulk","disconnect_payments"]);
export function can(role: Role, action: string): boolean {
  if (OWNER_ONLY.has(action)) return role === "owner";
  if (STAFF_ACTIONS.has(action)) return role === "owner" || role === "staff" || role === "consultant_admin";
  if (action === "browse" || action === "reserve") return true;
  if (action === "view_own_history") return role === "customer" || role === "owner" || role === "staff";
  return false;
}
export function paymentLabel(status: string): string {
  // Recorded card tender is never "paid".
  if (status === "succeeded") return "Paid";
  if (status === "recorded") return "Card recorded — not paid yet";
  if (status === "pending") return "Payment pending";
  if (status === "failed") return "Payment failed";
  if (status === "refunded") return "Refunded";
  if (status === "voided") return "Voided";
  return status;
}
