'use client'

import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'

interface Props {
  invoice: InvoiceWithLines
  profile: UserProfile
}

function fmt(n: number) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)
}
function fmtDate(d: string | null) {
  if (!d) return '—'
  return new Intl.DateTimeFormat('fr-FR').format(new Date(d))
}

export default function InvoicePreviewHTML({ invoice, profile }: Props) {
  const lines = [...(invoice.invoice_lines ?? [])].sort((a, b) => a.position - b.position)
  const typeLabel = invoice.type === 'quote' ? 'Devis' : invoice.type === 'credit_note' ? 'Avoir' : 'Facture'

  const hasModalites = profile.iban || invoice.payment_terms

  const footerText = profile.footer_text ?? (() => {
    const parts: string[] = []
    if (profile.company_name) parts.push(`${profile.company_name} — ${profile.legal_form ?? ''}`)
    if (profile.siret) parts.push(`N° Siren : ${profile.siret.slice(0, 9)}`)
    if (profile.city && profile.siret) parts.push(`R.C.S. ${profile.city.toUpperCase()}`)
    return parts.join(' — ') || null
  })()

  return (
    <div className="w-full h-full overflow-auto bg-white" style={{ fontFamily: 'Arial, Helvetica, sans-serif', fontSize: 11, color: '#111' }}>
      <div className="p-6" style={{ maxWidth: 640, margin: '0 auto' }}>

        {/* En-tête */}
        <div className="flex justify-between items-start mb-5">
          <div>
            {profile.logo_url
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={profile.logo_url} alt="logo" style={{ height: 70, maxWidth: 180, objectFit: 'contain', marginBottom: 6 }} />
              : null
            }
            <p className="font-bold text-sm">{profile.company_name || 'Mon Entreprise'}</p>
            {profile.address && <p className="text-gray-600" style={{ fontSize: 10 }}>{profile.address}</p>}
            {profile.city && <p className="text-gray-600" style={{ fontSize: 10 }}>{profile.zip_code} {profile.city}</p>}
            {profile.siret && <p className="text-gray-600" style={{ fontSize: 10 }}>SIRET : {profile.siret}</p>}
            {profile.tva_number && <p className="text-gray-600" style={{ fontSize: 10 }}>N° TVA : {profile.tva_number}</p>}
            {profile.email && <p className="text-gray-600" style={{ fontSize: 10 }}>{profile.email}</p>}
            {profile.phone && <p className="text-gray-600" style={{ fontSize: 10 }}>{profile.phone}</p>}
          </div>
          <div className="text-right">
            <p className="font-bold" style={{ fontSize: 16 }}>{typeLabel} {invoice.invoice_number}</p>
            <p className="text-gray-600" style={{ fontSize: 10, marginTop: 3 }}>Le {fmtDate(invoice.issue_date)}</p>
          </div>
        </div>

        {/* Client — encadré droite */}
        <div className="flex justify-end mb-5">
          <div style={{ border: '1px solid #999', padding: '8px 10px', minWidth: 180, fontSize: 10 }}>
            <p className="font-bold">{invoice.clients?.name || 'Client'}</p>
            {invoice.clients?.address && <p className="text-gray-700">{invoice.clients.address}</p>}
            {invoice.clients?.city && <p className="text-gray-700">{invoice.clients.zip_code} {invoice.clients.city}</p>}
            {invoice.clients?.siret && <p className="text-gray-600">N° Siren : {invoice.clients.siret.slice(0, 9)}</p>}
          </div>
        </div>

        {/* Tableau */}
        <div style={{ border: '1px solid #ccc', marginBottom: 16, fontSize: 10 }}>
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f0f0f0', borderBottom: '1px solid #ccc' }}>
                <th className="text-left py-1.5 px-2 font-semibold" style={{ width: '55%' }}>Description</th>
                <th className="text-right py-1.5 px-2 font-semibold">Qté</th>
                <th className="text-right py-1.5 px-2 font-semibold">TVA</th>
                <th className="text-right py-1.5 px-2 font-semibold">Total HT</th>
              </tr>
            </thead>
            <tbody>
              {lines.length === 0 ? (
                <tr><td colSpan={4} className="py-3 text-center text-gray-400">Aucune ligne</td></tr>
              ) : lines.flatMap((line, i) => {
                const rows = []
                if (line.title) {
                  rows.push(
                    <tr key={`${line.id}-title`} style={{ backgroundColor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
                      <td colSpan={4} className="py-1.5 px-2 font-bold text-gray-800" style={{ fontSize: 10, textAlign: 'left' }}>{line.title}</td>
                    </tr>
                  )
                }
                rows.push(
                  <tr key={line.id} style={i < lines.length - 1 ? { borderBottom: '1px solid #eee' } : {}}>
                    <td className="py-2 px-2 font-semibold">{line.description || '—'}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{line.quantity} {line.unit}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{line.tva_rate} %</td>
                    <td className="py-2 px-2 text-right text-gray-700">{fmt(line.total_ht)}</td>
                  </tr>
                )
                return rows
              })}
            </tbody>
          </table>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="mb-4 text-xs text-gray-700" style={{ whiteSpace: 'pre-line' }}>
            {invoice.notes}
          </div>
        )}

        {/* Bas : conditions + totaux */}
        <div className="flex gap-3 mb-5">
          <div className="flex-1 text-gray-600" style={{ border: '1px solid #ccc', padding: '8px 10px', fontSize: 9, lineHeight: 1.6 }}>
            {invoice.due_date && (
              <p>La présente facture sera payable au plus tard le <strong>{fmtDate(invoice.due_date)}</strong>.</p>
            )}
            {!profile.tva_number && (
              <p style={{ marginTop: 6 }}>TVA non applicable, article 293 B du Code général des impôts.</p>
            )}
            {hasModalites && (
              <p style={{ marginTop: 6 }}><strong>Modalités et conditions de règlement :</strong></p>
            )}
            {profile.iban && (
              <p>Par virement : {profile.iban}</p>
            )}
            {invoice.payment_terms && (
              <p style={{ marginTop: 4 }}>{invoice.payment_terms}</p>
            )}
            {profile.payment_conditions && (
              <p style={{ marginTop: 6, fontSize: 8 }}>{profile.payment_conditions}</p>
            )}
          </div>
          <div style={{ width: 190, border: '1px solid #ccc', fontSize: 10 }}>
            <div className="flex justify-between px-2 py-1.5" style={{ borderBottom: '1px solid #ccc' }}>
              <span>Total HT</span><span className="font-semibold">{fmt(invoice.subtotal_ht)}</span>
            </div>
            {(() => {
              const byRate: Record<number, number> = {}
              lines.forEach(l => {
                if (l.tva_rate > 0) byRate[l.tva_rate] = (byRate[l.tva_rate] ?? 0) + l.total_ht * (l.tva_rate / 100)
              })
              return Object.entries(byRate).sort().map(([rate, amount]) => (
                <div key={rate} className="flex justify-between px-2 py-1.5" style={{ borderBottom: '1px solid #ccc' }}>
                  <span>TVA {rate} %</span><span className="font-semibold">{fmt(amount)}</span>
                </div>
              ))
            })()}
            {invoice.discount > 0 && (
              <div className="flex justify-between px-2 py-1.5" style={{ borderBottom: '1px solid #ccc' }}>
                <span>Remise</span><span className="font-semibold">- {fmt(invoice.discount)}</span>
              </div>
            )}
            <div className="flex justify-between px-2 py-1.5" style={{ borderTop: '2px solid #ccc', fontWeight: 'bold' }}>
              <span>Total TTC</span><span>{fmt(invoice.total_ttc)}</span>
            </div>
          </div>
        </div>

        {/* Footer bas de page */}
        {footerText && (
          <div style={{ borderTop: '1px solid #ddd', paddingTop: 8, textAlign: 'center', fontSize: 9, color: '#888' }}>
            {footerText}
          </div>
        )}

      </div>
    </div>
  )
}
