import type { TVARate } from '@/types/product'
import type { InvoiceLine } from '@/types/invoice'

export const TVA_RATES: { label: string; value: TVARate }[] = [
  { label: '0%', value: 0 },
  { label: '5,5%', value: 5.5 },
  { label: '10%', value: 10 },
  { label: '20%', value: 20 },
]

export function computeLineHT(quantity: number, unitPrice: number): number {
  return Math.round(quantity * unitPrice * 100) / 100
}

export function computeLineTVA(totalHT: number, tvaRate: TVARate): number {
  return Math.round(totalHT * (tvaRate / 100) * 100) / 100
}

export function computeLineTTC(totalHT: number, tvaRate: TVARate): number {
  return totalHT + computeLineTVA(totalHT, tvaRate)
}

export interface InvoiceTotals {
  subtotal_ht: number
  tva_amount: number
  total_ttc: number
}

export function computeInvoiceTotals(
  lines: Pick<InvoiceLine, 'total_ht' | 'tva_rate' | 'quantity' | 'unit_price'>[],
  discount = 0
): InvoiceTotals {
  let subtotal_ht = 0
  let tva_amount = 0

  for (const line of lines) {
    const ht = line.total_ht
    subtotal_ht += ht
    tva_amount += computeLineTVA(ht, line.tva_rate as TVARate)
  }

  // Apply discount on HT
  const discountAmount = discount
  const ht_after_discount = Math.max(0, subtotal_ht - discountAmount)

  // Recalculate TVA proportionally after discount
  const tva_ratio = subtotal_ht > 0 ? ht_after_discount / subtotal_ht : 1
  const adjusted_tva = Math.round(tva_amount * tva_ratio * 100) / 100
  const total_ttc = Math.round((ht_after_discount + adjusted_tva) * 100) / 100

  return {
    subtotal_ht: Math.round(subtotal_ht * 100) / 100,
    tva_amount: adjusted_tva,
    total_ttc,
  }
}

export function isAutoEntrepreneurWithoutTVA(legalForm: string, tvaNumber: string | null): boolean {
  return legalForm === 'auto-entrepreneur' && !tvaNumber
}
