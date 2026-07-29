'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import InvoiceForm from '@/components/invoice/InvoiceForm'
import { getInvoiceWithLines, getProfile, getClients, getProducts } from '@/lib/storage'
import type { InvoiceSchemaType } from '@/lib/validations/invoice.schema'
import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'
import type { Client } from '@/types/client'
import type { Product } from '@/types/product'

export default function InvoiceEditPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [inv, setInv] = useState<InvoiceWithLines | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [notFoundState, setNotFoundState] = useState(false)

  useEffect(() => {
    const invoiceData = getInvoiceWithLines(id)
    if (!invoiceData) { setNotFoundState(true); return }
    if (invoiceData.status !== 'draft') { router.replace(`/invoices/${id}`); return }
    setInv(invoiceData)
    setProfile(getProfile())
    setClients(getClients().sort((a, b) => a.name.localeCompare(b.name)))
    setProducts(getProducts().sort((a, b) => a.name.localeCompare(b.name)))
  }, [id, router])

  if (notFoundState) return <div className="text-center py-12 text-gray-400">Facture introuvable</div>
  if (!inv || !profile) return <div className="text-center py-12 text-gray-400">Chargement…</div>

  const defaultValues: Partial<InvoiceSchemaType> = {
    client_id: inv.client_id,
    type: inv.type,
    issue_date: inv.issue_date,
    due_date: inv.due_date ?? '',
    template_id: inv.template_id,
    notes: inv.notes ?? '',
    payment_terms: inv.payment_terms ?? '',
    discount: inv.discount,
    lines: inv.invoice_lines
      .sort((a, b) => a.position - b.position)
      .map((l) => ({
        product_id: l.product_id ?? undefined,
        title: l.title ?? '',
        description: l.description,
        quantity: l.quantity,
        unit: l.unit,
        unit_price: l.unit_price,
        tva_rate: l.tva_rate,
      })),
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Modifier la facture</h1>
        <p className="text-sm text-gray-500 mt-1">{inv.invoice_number}</p>
      </div>
      <InvoiceForm
        profile={profile}
        clients={clients}
        products={products}
        defaultValues={defaultValues}
        invoiceId={id}
        mode={inv.type === 'quote' ? 'quote' : 'invoice'}
      />
    </div>
  )
}
