// Los importes de una cotización siempre se calculan aquí, en centavos.
// Nunca se confía en los totales enviados por el navegador.
export class InvalidQuotationError extends Error {}

const MAX_CENTS = 9_999_999_999; // numeric(10,2)

export function normalizeQuotationLine(quantityValue: unknown, unitPriceValue: unknown) {
  const quantityHundredths = Math.round(Number(quantityValue) * 100);
  const unitPriceCents = Math.round(Number(unitPriceValue) * 100);
  if (!Number.isFinite(quantityHundredths) || quantityHundredths <= 0) {
    throw new InvalidQuotationError("La cantidad de cada concepto debe ser mayor a cero");
  }
  if (!Number.isFinite(unitPriceCents) || unitPriceCents < 0) {
    throw new InvalidQuotationError("El precio unitario debe ser un número válido");
  }
  const subtotalCents = Math.round((quantityHundredths * unitPriceCents) / 100);
  if (quantityHundredths > MAX_CENTS || unitPriceCents > MAX_CENTS || subtotalCents > MAX_CENTS) {
    throw new InvalidQuotationError("El importe del concepto excede el monto permitido");
  }
  return {
    quantity: (quantityHundredths / 100).toFixed(2),
    unitPrice: (unitPriceCents / 100).toFixed(2),
    subtotal: (subtotalCents / 100).toFixed(2),
  };
}

export function calculateQuotationTotals(lines: { subtotal: string }[], includeIVA: boolean) {
  const subtotalCents = lines.reduce((sum, line) => sum + Math.round(Number(line.subtotal) * 100), 0);
  const ivaCents = includeIVA ? Math.round(subtotalCents * 0.16) : 0;
  if (subtotalCents + ivaCents > MAX_CENTS) {
    throw new InvalidQuotationError("El total de la cotización excede el monto permitido");
  }
  return {
    subtotal: (subtotalCents / 100).toFixed(2),
    iva: (ivaCents / 100).toFixed(2),
    total: ((subtotalCents + ivaCents) / 100).toFixed(2),
  };
}
