import type { Client } from './client'
import type { TVARate } from './product'

export type InvoiceType = 'invoice' | 'quote' | 'credit_note'

export type InvoiceStatus =
  | 'draft'
  | 'sent'
  | 'paid'
  | 'overdue'
  | 'cancelled'
  | 'accepted'
  | 'refused'
  | 'expired'

export type TemplateId = 'modern' | 'classic' | 'minimal' | 'legal'

export interface InvoiceLine {
  id: string
  invoice_id: string
  product_id: string | null
  title: string | null
  description: string
  quantity: number
  unit: string
  unit_price: number
  tva_rate: TVARate
  total_ht: number
  position: number
}

export type InvoiceLineInsert = Omit<InvoiceLine, 'id' | 'invoice_id'>

export interface Invoice {
  id: string
  user_id: string
  client_id: string
  invoice_number: string
  type: InvoiceType
  status: InvoiceStatus
  issue_date: string
  due_date: string | null
  subtotal_ht: number
  tva_amount: number
  total_ttc: number
  discount: number
  notes: string | null
  payment_terms: string | null
  footer_text: string | null
  template_id: TemplateId
  pdf_url: string | null
  sent_at: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
}

export interface InvoiceWithClient extends Invoice {
  clients: Client
}

export interface InvoiceWithLines extends Invoice {
  clients: Client
  invoice_lines: InvoiceLine[]
}

export type InvoiceInsert = Omit<
  Invoice,
  'id' | 'user_id' | 'invoice_number' | 'pdf_url' | 'sent_at' | 'paid_at' | 'created_at' | 'updated_at'
>

export type InvoiceUpdate = Partial<InvoiceInsert>

export interface InvoiceFormData {
  client_id: string
  type: InvoiceType
  issue_date: string
  due_date: string
  template_id: TemplateId
  notes: string
  payment_terms: string
  discount: number
  lines: {
    product_id?: string
    description: string
    quantity: number
    unit: string
    unit_price: number
    tva_rate: TVARate
  }[]
}
