// FaturaPro localStorage data layer
// Keys: fp_invoices, fp_clients, fp_products, fp_profile, fp_invoice_counter

import type { Invoice, InvoiceLine, InvoiceWithClient, InvoiceWithLines } from '@/types/invoice'
import type { Client } from '@/types/client'
import type { Product } from '@/types/product'
import type { UserProfile } from '@/types/user'

// ── helpers ──────────────────────────────────────────────────────────────────

function isClient() {
  return typeof window !== 'undefined'
}

function read<T>(key: string, fallback: T): T {
  if (!isClient()) return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T): void {
  if (!isClient()) return
  localStorage.setItem(key, JSON.stringify(value))
}

export function uuid(): string {
  return crypto.randomUUID()
}

// ── Profile ───────────────────────────────────────────────────────────────────

const DEFAULT_PAYMENT_CONDITIONS = `Passé ce délai, sans obligation d'envoi d'une relance, conformément à l'article L441-10 II du Code de Commerce il sera appliqué une pénalité calculée à un taux annuel de 10 %. Une indemnité forfaitaire pour frais de recouvrement de 40 € sera aussi exigible. Escompte pour paiement anticipé : néant.`

const DEFAULT_PROFILE: UserProfile = {
  id: 'local',
  company_name: 'KTGR',
  legal_form: 'SARL',
  siret: null,
  tva_number: null,
  address: null,
  city: null,
  zip_code: null,
  country: 'France',
  logo_url: null,
  email: null,
  phone: null,
  iban: null,
  bic: null,
  invoice_prefix: 'FAC',
  invoice_counter: 1,
  payment_conditions: DEFAULT_PAYMENT_CONDITIONS,
  footer_text: null,
  plan: 'free',
  created_at: new Date().toISOString(),
}

export function getProfile(): UserProfile {
  return read<UserProfile>('fp_profile', DEFAULT_PROFILE)
}

export function saveProfile(data: Partial<UserProfile>): UserProfile {
  const current = getProfile()
  const updated = { ...current, ...data, id: 'local' }
  write('fp_profile', updated)
  return updated
}

// ── Invoice counter ───────────────────────────────────────────────────────────

function nextInvoiceNumber(prefix: string): string {
  const counter = read<number>('fp_invoice_counter', 1)
  write('fp_invoice_counter', counter + 1)
  const year = new Date().getFullYear()
  const padded = String(counter).padStart(4, '0')
  return `${prefix}-${year}-${padded}`
}

// ── Clients ───────────────────────────────────────────────────────────────────

export function getClients(): Client[] {
  return read<Client[]>('fp_clients', [])
}

export function getClientById(id: string): Client | null {
  return getClients().find((c) => c.id === id) ?? null
}

export function createClient(data: Omit<Client, 'id' | 'user_id' | 'created_at'>): Client {
  const clients = getClients()
  const newClient: Client = {
    ...data,
    id: uuid(),
    user_id: 'local',
    created_at: new Date().toISOString(),
  }
  write('fp_clients', [...clients, newClient])
  return newClient
}

export function updateClient(id: string, data: Partial<Client>): Client | null {
  const clients = getClients()
  const idx = clients.findIndex((c) => c.id === id)
  if (idx === -1) return null
  const updated = { ...clients[idx], ...data }
  clients[idx] = updated
  write('fp_clients', clients)
  return updated
}

export function deleteClient(id: string): void {
  write('fp_clients', getClients().filter((c) => c.id !== id))
}

// ── Products ──────────────────────────────────────────────────────────────────

export function getProducts(): Product[] {
  return read<Product[]>('fp_products', [])
}

export function createProduct(data: Omit<Product, 'id' | 'user_id' | 'created_at'>): Product {
  const products = getProducts()
  const newProduct: Product = {
    ...data,
    id: uuid(),
    user_id: 'local',
    created_at: new Date().toISOString(),
  }
  write('fp_products', [...products, newProduct])
  return newProduct
}

export function deleteProduct(id: string): void {
  write('fp_products', getProducts().filter((p) => p.id !== id))
}

// ── Invoices ──────────────────────────────────────────────────────────────────

interface StoredInvoice extends Invoice {
  invoice_lines: InvoiceLine[]
}

export function getInvoices(): StoredInvoice[] {
  return read<StoredInvoice[]>('fp_invoices', [])
}

export function getInvoiceById(id: string): StoredInvoice | null {
  return getInvoices().find((inv) => inv.id === id) ?? null
}

export function getInvoiceWithLines(id: string): InvoiceWithLines | null {
  const inv = getInvoiceById(id)
  if (!inv) return null
  const client = getClientById(inv.client_id) ?? {
    id: inv.client_id,
    user_id: 'local',
    type: 'company' as const,
    name: 'Client inconnu',
    email: null,
    phone: null,
    address: null,
    city: null,
    zip_code: null,
    country: 'France',
    siret: null,
    tva_number: null,
    notes: null,
    created_at: new Date().toISOString(),
  }
  return { ...inv, clients: client }
}

export function getInvoicesWithClient(type?: string): InvoiceWithClient[] {
  const invoices = getInvoices()
  const filtered = type ? invoices.filter((inv) => inv.type === type) : invoices
  return filtered.map((inv) => {
    const client = getClientById(inv.client_id) ?? {
      id: inv.client_id,
      user_id: 'local',
      type: 'company' as const,
      name: 'Client inconnu',
      email: null,
      phone: null,
      address: null,
      city: null,
      zip_code: null,
      country: 'France',
      siret: null,
      tva_number: null,
      notes: null,
      created_at: new Date().toISOString(),
    }
    return { ...inv, clients: client }
  })
}

interface CreateInvoiceInput {
  client_id: string
  type: Invoice['type']
  status?: Invoice['status']
  issue_date: string
  due_date?: string | null
  subtotal_ht: number
  tva_amount: number
  total_ttc: number
  discount: number
  notes?: string | null
  payment_terms?: string | null
  footer_text?: string | null
  template_id?: Invoice['template_id']
  lines: Omit<InvoiceLine, 'id' | 'invoice_id'>[]
}

export function createInvoice(data: CreateInvoiceInput): StoredInvoice {
  const profile = getProfile()
  const invoice_number = nextInvoiceNumber(profile.invoice_prefix)
  const now = new Date().toISOString()
  const id = uuid()

  const invoice_lines: InvoiceLine[] = data.lines.map((l, i) => ({
    ...l,
    id: uuid(),
    invoice_id: id,
    position: i,
  }))

  const newInvoice: StoredInvoice = {
    id,
    user_id: 'local',
    client_id: data.client_id,
    invoice_number,
    type: data.type,
    status: data.status ?? 'draft',
    issue_date: data.issue_date,
    due_date: data.due_date ?? null,
    subtotal_ht: data.subtotal_ht,
    tva_amount: data.tva_amount,
    total_ttc: data.total_ttc,
    discount: data.discount,
    notes: data.notes ?? null,
    payment_terms: data.payment_terms ?? null,
    footer_text: data.footer_text ?? null,
    template_id: data.template_id ?? 'legal',
    pdf_url: null,
    sent_at: null,
    paid_at: null,
    created_at: now,
    updated_at: now,
    invoice_lines,
  }

  const invoices = getInvoices()
  write('fp_invoices', [newInvoice, ...invoices])
  return newInvoice
}

export function updateInvoice(id: string, data: Partial<CreateInvoiceInput>): StoredInvoice | null {
  const invoices = getInvoices()
  const idx = invoices.findIndex((inv) => inv.id === id)
  if (idx === -1) return null

  const existing = invoices[idx]
  const now = new Date().toISOString()

  let invoice_lines = existing.invoice_lines
  if (data.lines) {
    invoice_lines = data.lines.map((l, i) => ({
      ...l,
      id: uuid(),
      invoice_id: id,
      position: i,
    }))
  }

  const updated: StoredInvoice = {
    ...existing,
    ...(data.client_id !== undefined && { client_id: data.client_id }),
    ...(data.type !== undefined && { type: data.type }),
    ...(data.status !== undefined && { status: data.status }),
    ...(data.issue_date !== undefined && { issue_date: data.issue_date }),
    ...(data.due_date !== undefined && { due_date: data.due_date ?? null }),
    ...(data.subtotal_ht !== undefined && { subtotal_ht: data.subtotal_ht }),
    ...(data.tva_amount !== undefined && { tva_amount: data.tva_amount }),
    ...(data.total_ttc !== undefined && { total_ttc: data.total_ttc }),
    ...(data.discount !== undefined && { discount: data.discount }),
    ...(data.notes !== undefined && { notes: data.notes ?? null }),
    ...(data.payment_terms !== undefined && { payment_terms: data.payment_terms ?? null }),
    ...(data.footer_text !== undefined && { footer_text: data.footer_text ?? null }),
    ...(data.template_id !== undefined && { template_id: data.template_id }),
    invoice_lines,
    updated_at: now,
  }

  invoices[idx] = updated
  write('fp_invoices', invoices)
  return updated
}

export function updateInvoiceStatus(
  id: string,
  status: Invoice['status'],
  extra?: { sent_at?: string; paid_at?: string }
): StoredInvoice | null {
  const invoices = getInvoices()
  const idx = invoices.findIndex((inv) => inv.id === id)
  if (idx === -1) return null
  invoices[idx] = { ...invoices[idx], status, ...extra, updated_at: new Date().toISOString() }
  write('fp_invoices', invoices)
  return invoices[idx]
}

export function deleteInvoice(id: string): void {
  write('fp_invoices', getInvoices().filter((inv) => inv.id !== id))
}

export function duplicateInvoice(id: string): StoredInvoice | null {
  const original = getInvoiceById(id)
  if (!original) return null
  return createInvoice({
    client_id: original.client_id,
    type: original.type,
    issue_date: new Date().toISOString().split('T')[0],
    due_date: original.due_date,
    subtotal_ht: original.subtotal_ht,
    tva_amount: original.tva_amount,
    total_ttc: original.total_ttc,
    discount: original.discount,
    notes: original.notes,
    payment_terms: original.payment_terms,
    footer_text: original.footer_text,
    template_id: original.template_id,
    lines: original.invoice_lines.map((l) => ({
      product_id: l.product_id,
      description: l.description,
      quantity: l.quantity,
      unit: l.unit,
      unit_price: l.unit_price,
      tva_rate: l.tva_rate,
      total_ht: l.total_ht,
      position: l.position,
    })),
  })
}
