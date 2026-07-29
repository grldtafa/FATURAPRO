'use client'

import { useRouter } from 'next/navigation'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import LineItemsEditor from '@/components/invoice/LineItemsEditor'
import { invoiceSchema, type InvoiceSchemaType } from '@/lib/validations/invoice.schema'
import { formatCurrency } from '@/lib/utils/formatters'
import { computeLineHT, computeInvoiceTotals, isAutoEntrepreneurWithoutTVA } from '@/lib/utils/tva'
import type { Client } from '@/types/client'
import type { Product } from '@/types/product'
import type { UserProfile } from '@/types/user'
import type { InvoiceWithLines } from '@/types/invoice'

const InvoicePreviewPanel = dynamic(
  () => import('@/components/invoice/InvoicePreviewPanel'),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full text-sm text-gray-400">
        Chargement...
      </div>
    ),
  }
)

interface InvoiceFormProps {
  profile: UserProfile
  clients: Client[]
  products: Product[]
  defaultValues?: Partial<InvoiceSchemaType>
  invoiceId?: string
  mode?: 'invoice' | 'quote'
}

export default function InvoiceForm({
  profile,
  clients,
  products,
  defaultValues,
  invoiceId,
  mode = 'invoice',
}: InvoiceFormProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const hideTVA = isAutoEntrepreneurWithoutTVA(profile.legal_form, profile.tva_number)

  const today = new Date().toISOString().split('T')[0]
  const due30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const methods = useForm<InvoiceSchemaType>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: defaultValues ?? {
      type: mode,
      issue_date: today,
      due_date: due30,
      template_id: 'legal',
      discount: 0,
      payment_terms: '30 jours nets',
      notes: '',
      lines: [{ description: '', quantity: 1, unit: 'unité', unit_price: 0, tva_rate: hideTVA ? 0 : 20 }],
    },
  })

  const { watch, register, setValue, formState: { errors } } = methods

  const lines = watch('lines') ?? []
  const discount = Number(watch('discount') ?? 0)
  const client_id = watch('client_id')
  const template_id = watch('template_id') ?? 'modern'
  const issue_date = watch('issue_date') ?? today
  const due_date = watch('due_date') ?? null
  const payment_terms = watch('payment_terms') ?? ''
  const notes = watch('notes') ?? ''
  const type = watch('type') ?? mode

  const mappedLines = lines.map((l) => ({
    total_ht: computeLineHT(Number(l.quantity), Number(l.unit_price)),
    tva_rate: l.tva_rate as 0 | 5.5 | 10 | 20,
    quantity: Number(l.quantity),
    unit_price: Number(l.unit_price),
  }))
  const totals = computeInvoiceTotals(mappedLines, discount)

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === client_id) ?? null,
    [clients, client_id]
  )

  const previewInvoice = useMemo<InvoiceWithLines>(() => ({
    id: 'preview',
    user_id: 'preview',
    client_id: client_id ?? '',
    invoice_number: type === 'quote' ? 'DEV-2026-0001' : 'FAC-2026-0001',
    type: type as InvoiceWithLines['type'],
    status: 'draft',
    issue_date,
    due_date: due_date ?? null,
    subtotal_ht: totals.subtotal_ht,
    tva_amount: totals.tva_amount,
    total_ttc: totals.total_ttc,
    discount,
    notes: notes || null,
    payment_terms: payment_terms || null,
    footer_text: null,
    template_id: template_id as InvoiceWithLines['template_id'],
    pdf_url: null,
    sent_at: null,
    paid_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    clients: selectedClient ?? {
      id: '',
      user_id: '',
      type: 'company',
      name: 'Client',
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
    },
    invoice_lines: lines.map((l, i) => ({
      id: `preview-${i}`,
      invoice_id: 'preview',
      product_id: null,
      title: l.title || null,
      description: l.description || ' ',
      quantity: Number(l.quantity) || 1,
      unit: l.unit || 'unité',
      unit_price: Number(l.unit_price) || 0,
      tva_rate: l.tva_rate as InvoiceWithLines['invoice_lines'][number]['tva_rate'],
      total_ht: computeLineHT(Number(l.quantity), Number(l.unit_price)),
      position: i,
    })),
  }), [client_id, template_id, issue_date, due_date, payment_terms, notes, type, totals, discount, lines, selectedClient])

  async function onSubmit(data: InvoiceSchemaType) {
    setSaving(true)
    setError(null)

    try {
      const { createInvoice, updateInvoice } = await import('@/lib/storage')
      const { computeLineHT, computeInvoiceTotals } = await import('@/lib/utils/tva')

      const mappedLines = data.lines.map((l) => ({
        total_ht: computeLineHT(Number(l.quantity), Number(l.unit_price)),
        tva_rate: l.tva_rate as 0 | 5.5 | 10 | 20,
        quantity: Number(l.quantity),
        unit_price: Number(l.unit_price),
      }))
      const totals = computeInvoiceTotals(mappedLines, Number(data.discount ?? 0))

      const linesPayload = data.lines.map((l, i) => ({
        product_id: l.product_id ?? null,
        title: l.title || null,
        description: l.description,
        quantity: Number(l.quantity),
        unit: l.unit,
        unit_price: Number(l.unit_price),
        tva_rate: l.tva_rate as 0 | 5.5 | 10 | 20,
        total_ht: computeLineHT(Number(l.quantity), Number(l.unit_price)),
        position: i,
      }))

      let result
      if (invoiceId) {
        result = updateInvoice(invoiceId, {
          client_id: data.client_id,
          type: data.type,
          issue_date: data.issue_date,
          due_date: data.due_date || null,
          subtotal_ht: totals.subtotal_ht,
          tva_amount: totals.tva_amount,
          total_ttc: totals.total_ttc,
          discount: Number(data.discount ?? 0),
          notes: data.notes || null,
          payment_terms: data.payment_terms || null,
          template_id: data.template_id,
          lines: linesPayload,
        })
      } else {
        result = createInvoice({
          client_id: data.client_id,
          type: data.type,
          issue_date: data.issue_date,
          due_date: data.due_date || null,
          subtotal_ht: totals.subtotal_ht,
          tva_amount: totals.tva_amount,
          total_ttc: totals.total_ttc,
          discount: Number(data.discount ?? 0),
          notes: data.notes || null,
          payment_terms: data.payment_terms || null,
          template_id: data.template_id,
          lines: linesPayload,
        })
      }

      if (!result) {
        setError('Une erreur est survenue')
        setSaving(false)
        return
      }

      router.push(`/invoices/${result.id}`)
      router.refresh()
    } catch {
      setError('Une erreur est survenue')
      setSaving(false)
    }
  }

  return (
    <FormProvider {...methods}>
      <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-start">
      <form onSubmit={methods.handleSubmit(onSubmit, (validationErrors) => {
          const msgs = Object.values(validationErrors).map((e: any) => e?.message ?? 'Champ invalide').filter(Boolean)
          setError(msgs[0] ?? 'Veuillez corriger les erreurs du formulaire')
        })} className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
          <h2 className="font-semibold text-gray-800">Informations générales</h2>

          {/* Client */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="client_id">Client *</Label>
              <Select
                value={watch('client_id') ?? ''}
                onValueChange={(v) => setValue('client_id', v)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Sélectionner un client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.client_id && (
                <p className="text-xs text-red-500 mt-1">{errors.client_id.message}</p>
              )}
            </div>

          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="issue_date">Date d'émission *</Label>
              <Input id="issue_date" type="date" {...register('issue_date')} className="mt-1" />
              {errors.issue_date && (
                <p className="text-xs text-red-500 mt-1">{errors.issue_date.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="due_date">Date d'échéance</Label>
              <Input id="due_date" type="date" {...register('due_date')} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="payment_terms">Conditions de paiement</Label>
              <Input
                id="payment_terms"
                placeholder="30 jours nets"
                {...register('payment_terms')}
                className="mt-1"
              />
            </div>
          </div>
        </div>

        {/* Lines */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Prestations / Articles</h2>
          <LineItemsEditor products={products} hideTVA={hideTVA} />

          {/* Totals */}
          <div className="flex justify-end mt-4">
            <div className="w-72 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Sous-total HT</span>
                <span>{formatCurrency(totals.subtotal_ht)}</span>
              </div>
              {!hideTVA && (
                <div className="flex justify-between text-gray-600">
                  <span>TVA</span>
                  <span>{formatCurrency(totals.tva_amount)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Remise</span>
                  <span>- {formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base text-gray-900 border-t pt-2">
                <span>Total {hideTVA ? 'HT' : 'TTC'}</span>
                <span>{formatCurrency(totals.total_ttc)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes & discount */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Options</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="discount">Remise (€ HT)</Label>
              <Input id="discount" type="number" step="0.01" min="0" {...register('discount')} className="mt-1" />
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Notes internes</Label>
            <Textarea
              id="notes"
              placeholder="Notes visibles sur la facture…"
              {...register('notes')}
              className="mt-1"
              rows={3}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Annuler
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Enregistrement…' : invoiceId ? 'Mettre à jour' : 'Créer la facture'}
          </Button>
        </div>
      </form>

      {/* Live PDF preview — sticky on large screens */}
      <div className="hidden lg:block sticky top-6 bg-white rounded-xl border border-gray-100 overflow-hidden" style={{ maxHeight: '90vh' }}>
        <div className="px-4 py-3 border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wide">
          Aperçu
        </div>
        <div className="overflow-auto" style={{ maxHeight: 'calc(90vh - 44px)' }}>
          <InvoicePreviewPanel invoice={previewInvoice} profile={profile} />
        </div>
      </div>

      </div>
    </FormProvider>
  )
}
