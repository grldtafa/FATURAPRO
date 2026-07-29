'use client'

import { useEffect, useState } from 'react'
import { useParams, notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/invoice/StatusBadge'
import { formatDate } from '@/lib/utils/formatters'
import { Send, Edit, ArrowLeft, CheckCircle } from 'lucide-react'
import PrintPDFButton from '@/components/invoice/PrintPDFButton'
import { getInvoiceWithLines, getProfile, updateInvoiceStatus } from '@/lib/storage'
import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'

function fmt(n: number) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)
}

export default function InvoiceDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [inv, setInv] = useState<InvoiceWithLines | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [notFoundState, setNotFoundState] = useState(false)

  useEffect(() => {
    const invoiceData = getInvoiceWithLines(id)
    if (!invoiceData) {
      setNotFoundState(true)
      return
    }
    setInv(invoiceData)
    setProfile(getProfile())
  }, [id])

  if (notFoundState) return <div className="text-center py-12 text-gray-400">Facture introuvable</div>
  if (!inv || !profile) return <div className="text-center py-12 text-gray-400">Chargement…</div>

  const lines = [...(inv.invoice_lines ?? [])].sort((a, b) => a.position - b.position)
  const typeLabel = inv.type === 'quote' ? 'Devis' : inv.type === 'credit_note' ? 'Avoir' : 'Facture'

  const paymentLines: string[] = []
  if (inv.due_date) paymentLines.push(`La présente facture sera payable au plus tard le ${formatDate(inv.due_date)}.`)
  if (!profile?.tva_number) paymentLines.push('TVA non applicable, article 293 B du Code général des impôts.')
  if (profile?.iban) paymentLines.push(`Par virement :\n${profile.iban}`)
  if (inv.payment_terms) paymentLines.push(inv.payment_terms)
  if (profile?.payment_conditions) paymentLines.push(profile.payment_conditions)

  const footerText = profile?.footer_text ?? (() => {
    const parts: string[] = []
    if (profile?.company_name) parts.push(`${profile.company_name} — ${profile.legal_form ?? ''}`)
    if (profile?.siret) parts.push(`N° Siren : ${profile.siret.slice(0, 9)}`)
    if (profile?.city && profile?.siret) parts.push(`R.C.S. ${profile.city.toUpperCase()}`)
    return parts.join(' — ') || null
  })()

  function handleMarkSent() {
    const updated = updateInvoiceStatus(id, 'sent', { sent_at: new Date().toISOString() })
    if (updated) setInv((prev) => prev ? { ...prev, status: 'sent', sent_at: updated.sent_at } : prev)
  }

  function handleMarkPaid() {
    const updated = updateInvoiceStatus(id, 'paid', { paid_at: new Date().toISOString() })
    if (updated) setInv((prev) => prev ? { ...prev, status: 'paid', paid_at: updated.paid_at } : prev)
  }

  return (
    <>
      <style>{`
        @media print {
          @page { size: A4; margin: 15mm 15mm 25mm 15mm; }
          body * { visibility: hidden; }
          #invoice-print, #invoice-print * { visibility: visible; }
          #invoice-print {
            position: absolute; top: 0; left: 0; right: 0;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 10.5pt; color: #111; background: white;
          }
          #invoice-bottom {
            position: fixed;
            bottom: 0; left: 0; right: 0;
            padding: 6pt 15mm;
          }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
        @media screen {
          #invoice-print { min-height: auto; }
        }
      `}</style>

      <div className="space-y-6 max-w-3xl">

        <div className="print:hidden">
          <div className="flex items-center gap-3 mb-2">
            <Link href="/invoices">
              <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-gray-900">{inv.invoice_number}</h1>
                <StatusBadge status={inv.status} />
              </div>
              <p className="text-xs text-gray-500 mt-0.5 truncate">
                {formatDate(inv.issue_date)} · {inv.clients?.name}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pl-11">
            {inv.status === 'draft' && (
              <Link href={`/invoices/${id}/edit`}>
                <Button variant="outline" size="sm"><Edit className="mr-1.5 h-3.5 w-3.5" />Modifier</Button>
              </Link>
            )}
            <PrintPDFButton invoiceId={id} />
            {inv.status === 'draft' && (
              <Button size="sm" onClick={handleMarkSent}>
                <Send className="mr-1.5 h-3.5 w-3.5" />Marquer envoyée
              </Button>
            )}
            {inv.status === 'sent' && (
              <Button size="sm" variant="outline" className="text-green-700 border-green-300" onClick={handleMarkPaid}>
                <CheckCircle className="mr-1.5 h-3.5 w-3.5" />Marquer payée
              </Button>
            )}
          </div>
        </div>

        <div id="invoice-print" className="bg-white border border-gray-200 p-4 sm:p-8 text-sm flex flex-col overflow-x-auto" style={{ minHeight: 'auto' }}>

          <div id="invoice-content">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="font-bold text-base">{profile?.company_name}</p>
                {profile?.address && <p className="text-gray-600 text-xs mt-0.5">{profile.address}</p>}
                {profile?.city && <p className="text-gray-600 text-xs">{profile.zip_code} {profile.city}</p>}
                {profile?.siret && <p className="text-gray-600 text-xs">SIRET : {profile.siret}</p>}
                {profile?.tva_number && <p className="text-gray-600 text-xs">N° TVA : {profile.tva_number}</p>}
                {profile?.email && <p className="text-gray-600 text-xs">{profile.email}</p>}
                {profile?.phone && <p className="text-gray-600 text-xs">{profile.phone}</p>}
              </div>
              <div className="text-right">
                <p className="font-bold text-xl">{typeLabel} {inv.invoice_number}</p>
                <p className="text-gray-600 text-xs mt-1">Le {formatDate(inv.issue_date)}</p>
              </div>
            </div>

            <div className="flex justify-end mb-6">
              <div className="border border-gray-400 p-3 text-xs min-w-48">
                <p className="font-bold">{inv.clients?.name}</p>
                {inv.clients?.address && <p className="text-gray-700 mt-0.5">{inv.clients.address}</p>}
                {inv.clients?.city && <p className="text-gray-700">{inv.clients.zip_code} {inv.clients.city}</p>}
                {inv.clients?.siret && <p className="text-gray-600 mt-0.5">N° Siren : {inv.clients.siret.slice(0, 9)}</p>}
                {inv.clients?.tva_number && <p className="text-gray-600">N° TVA : {inv.clients.tva_number}</p>}
              </div>
            </div>

            <div style={{ border: '1px solid #ccc', marginBottom: 20 }}>
              <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f0f0f0', borderBottom: '1px solid #ccc' }}>
                    <th className="text-left py-2 px-3 font-semibold text-sm" style={{ width: '60%' }}>Description</th>
                    <th className="text-right py-2 px-3 font-semibold text-sm">Qté</th>
                    <th className="text-right py-2 px-3 font-semibold text-sm">TVA</th>
                    <th className="text-right py-2 px-3 font-semibold text-sm">Total HT</th>
                  </tr>
                </thead>
                {lines.map((line, i) => (
                  <tbody key={line.id}>
                    {line.title && (
                      <tr style={{ backgroundColor: '#f0f0f0', borderTop: '1px solid #ccc', borderBottom: '1px solid #ccc' }}>
                        <td colSpan={4} className="py-1.5 px-3 font-bold text-sm">{line.title}</td>
                      </tr>
                    )}
                    <tr style={i < lines.length - 1 ? { borderBottom: '1px solid #eee' } : {}}>
                      <td className="py-2.5 px-3 font-semibold text-sm">{line.description}</td>
                      <td className="py-2.5 px-3 text-right text-xs text-gray-600">{line.quantity} {line.unit}</td>
                      <td className="py-2.5 px-3 text-right text-xs text-gray-600">{line.tva_rate} %</td>
                      <td className="py-2.5 px-3 text-right text-gray-700 text-sm">{fmt(line.total_ht)}</td>
                    </tr>
                  </tbody>
                ))}
              </table>
            </div>

            {inv.notes && (
              <div className="mb-5 text-xs text-gray-700" style={{ whiteSpace: 'pre-line' }}>
                {inv.notes}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 border border-gray-300 p-3 text-xs text-gray-600 leading-relaxed">
                {paymentLines.map((line, i) => (
                  <p key={i} className={i > 0 ? 'mt-2' : ''} style={{ whiteSpace: 'pre-line' }}>{line}</p>
                ))}
              </div>
              <div className="w-full sm:w-48 border border-gray-300 shrink-0">
                <div className="flex justify-between px-3 py-2 text-xs" style={{ borderBottom: '1px solid #ccc' }}>
                  <span>Total HT</span>
                  <span className="font-semibold">{fmt(inv.subtotal_ht)}</span>
                </div>
                {inv.tva_amount > 0 && (
                  <div className="flex justify-between px-3 py-2 text-xs" style={{ borderBottom: '1px solid #ccc' }}>
                    <span>TVA</span>
                    <span className="font-semibold">{fmt(inv.tva_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between px-3 py-2 text-xs font-bold">
                  <span>Total TTC</span>
                  <span>{fmt(inv.total_ttc)}</span>
                </div>
              </div>
            </div>
          </div>

          <div id="invoice-bottom" className="mt-auto pt-6">
            {footerText && (
              <div className="border-t border-gray-200 pt-3 text-center text-xs text-gray-500">
                {footerText}
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  )
}
