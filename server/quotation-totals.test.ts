import test from "node:test";
import assert from "node:assert/strict";
import { calculateQuotationTotals, InvalidQuotationError, normalizeQuotationLine } from "./quotation-totals";

test("calcula renglones, IVA y total en centavos", () => {
  const lines = [normalizeQuotationLine("3", "0.10"), normalizeQuotationLine(2.5, 1000)];
  assert.deepEqual(lines.map(line => line.subtotal), ["0.30", "2500.00"]);
  assert.deepEqual(calculateQuotationTotals(lines, true), { subtotal: "2500.30", iva: "400.05", total: "2900.35" });
  assert.deepEqual(calculateQuotationTotals(lines, false), { subtotal: "2500.30", iva: "0.00", total: "2500.30" });
});

test("rechaza cantidades, precios y montos inválidos", () => {
  for (const [quantity, price] of [[0, 1], [-1, 1], ["x", 1], [1, -1], [1, "x"], [99999999, 99999999]]) {
    assert.throws(() => normalizeQuotationLine(quantity, price), InvalidQuotationError);
  }
  assert.throws(() => calculateQuotationTotals([{ subtotal: "99999999.99" }], true), InvalidQuotationError);
});
