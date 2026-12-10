export function balance(movements, variantId) {
    return movements.filter(m => m.variantId === variantId).reduce((s, m) => s + m.qtyDelta, 0);
}
export function assertCanSell(current, qty) {
    if (qty <= 0)
        throw new Error("BAD_QTY");
    if (current < qty)
        throw new Error("OUT_OF_STOCK");
}
