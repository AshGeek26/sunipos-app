export interface VatBreakdown {
  grossPesewas: number;
  taxablePesewas: number;
  vatPesewas: number;
  rate: number;
}

export function calculateVatBreakdownFromGross(
  grossPesewas: number,
  rate = 0.15,
): VatBreakdown {
  if (grossPesewas <= 0) {
    return {
      grossPesewas: 0,
      taxablePesewas: 0,
      vatPesewas: 0,
      rate,
    };
  }

  const taxablePesewas = Math.round(grossPesewas / (1 + rate));
  const vatPesewas = Math.max(0, grossPesewas - taxablePesewas);

  return {
    grossPesewas,
    taxablePesewas,
    vatPesewas,
    rate,
  };
}
