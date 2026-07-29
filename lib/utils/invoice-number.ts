// Invoice number generation is now handled by lib/storage/index.ts (localStorage)
// This file is kept for compatibility but is no longer used.
export function generateInvoiceNumber(_prefix: string, _counter: number): string {
  const year = new Date().getFullYear()
  const padded = String(_counter).padStart(4, '0')
  return `${_prefix}-${year}-${padded}`
}
