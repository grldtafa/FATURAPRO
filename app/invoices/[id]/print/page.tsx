'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { getInvoiceWithLines, getProfile } from '@/lib/storage'
import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'
import PrintButton from './PrintButton'

function fmt(n: number) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)
}
function fmtDate(d: string | null) {
  if (!d) return '—'
  return new Intl.DateTimeFormat('fr-FR').format(new Date(d))
}

export default function InvoicePrintPage() {
  const params = useParams()
  const id = params.id as string
  const [inv, setInv] = useState<InvoiceWithLines | null>(null)
  const [prof, setProf] = useState<UserProfile | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const invoiceData = getInvoiceWithLines(id)
    if (!invoiceData) { setNotFound(true); return }
    setInv(invoiceData)
    setProf(getProfile())
    document.title = invoiceData.invoice_number
  }, [id])

  if (notFound) return <div>Facture introuvable</div>
  if (!inv || !prof) return null

  const lines = [...(inv.invoice_lines ?? [])].sort((a, b) => a.position - b.position)
  const typeLabel = inv.type === 'quote' ? 'Devis' : inv.type === 'credit_note' ? 'Avoir' : 'Facture'
  const isLegal = inv.template_id === 'legal'

  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <title>{inv.invoice_number}</title>
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, Helvetica, sans-serif; font-size: 11pt; color: #1a1a1a; background: white; }

          @media screen {
            body { background: #f0f0f0; padding: 20px 20px 40px; }
            .page { background: white; width: 210mm; min-height: 297mm; margin: 0 auto; padding: 18mm 16mm 14mm 16mm; box-shadow: 0 2px 16px rgba(0,0,0,0.15); }
            .screen-spacer { height: 12px; }
          }

          @media print {
            body { background: white; padding: 0; margin: 0; }
            .page { width: 100%; min-height: auto; margin: 0; padding: 0; box-shadow: none; }
            @page { size: A4; margin: 18mm 16mm 14mm 16mm; }
          }

          .page-body { display: block; }
          .page-bottom { margin-top: 24px; }

          tr { page-break-inside: avoid; }
          .legal-bottom { page-break-inside: avoid; }
          .footer-legal { page-break-inside: avoid; }

          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
          .company-name { font-size: 14pt; font-weight: bold; margin-bottom: 4px; }
          .company-addr { font-size: 9.5pt; color: #555; line-height: 1.6; }
          .title-block { text-align: right; }
          .invoice-title { font-size: 22pt; font-weight: bold; color: #1a1a1a; }
          .invoice-date { font-size: 10pt; color: #555; margin-top: 4px; }

          .client-box { border: 1px solid #999; padding: 10px 12px; min-width: 200px; margin-bottom: 20px; font-size: 10pt; line-height: 1.6; }
          .client-box.right { float: right; clear: both; }
          .client-name { font-weight: bold; }

          .accent { height: 3px; background: #2563eb; border-radius: 2px; margin-bottom: 20px; }
          .addresses { display: flex; justify-content: space-between; margin-bottom: 20px; }
          .addr-block { width: 45%; }
          .addr-label { font-size: 7.5pt; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px; font-weight: bold; }
          .addr-name { font-size: 11pt; font-weight: bold; margin-bottom: 3px; }
          .addr-text { font-size: 9pt; color: #475569; line-height: 1.5; }

          .meta-row { display: flex; gap: 16px; background: #f8fafc; padding: 10px 12px; border-radius: 6px; margin-bottom: 20px; }
          .meta-item { flex: 1; }
          .meta-label { font-size: 7.5pt; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; font-weight: bold; margin-bottom: 3px; }
          .meta-value { font-size: 10pt; font-weight: bold; color: #1e293b; }

          table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 10pt; }
          .table-modern thead tr { background: #1e293b; color: white; }
          .table-modern thead th { padding: 8px 10px; text-align: left; font-size: 8.5pt; font-weight: bold; }
          .table-modern thead th:not(:first-child) { text-align: right; }
          .table-modern tbody tr:nth-child(even) { background: #f8fafc; }
          .table-modern tbody td { padding: 8px 10px; border-bottom: 1px solid #f1f5f9; }
          .table-modern tbody td:not(:first-child) { text-align: right; }

          .table-legal { border: 1px solid #ccc; border-collapse: collapse; }
          .table-legal thead { display: table-header-group; }
          .table-legal thead tr { background: #f0f0f0; }
          .table-legal thead th { padding: 8px 10px; text-align: left; font-size: 10pt; font-weight: bold; border-bottom: 1px solid #ccc; }
          .table-legal thead th:last-child { text-align: right; }
          .table-legal tbody { break-inside: avoid; page-break-inside: avoid; }
          .table-legal tbody td { padding: 9px 10px; border-bottom: 1px solid #eee; font-weight: bold; }
          .table-legal tbody td:last-child { text-align: right; font-weight: normal; }
          .table-legal .title-row td { background: #f0f0f0; font-weight: bold; border-top: 1px solid #ccc; border-bottom: 1px solid #ccc; padding: 5px 10px; }

          .totals-wrap { display: flex; justify-content: flex-end; margin-top: 8px; }
          .totals-box { width: 240px; }
          .totals-row { display: flex; justify-content: space-between; padding: 5px 10px; font-size: 10pt; color: #555; }
          .totals-final { display: flex; justify-content: space-between; padding: 8px 10px; background: #2563eb; color: white; border-radius: 4px; font-weight: bold; font-size: 11pt; margin-top: 4px; }

          .legal-bottom { display: flex; gap: 16px; margin-top: 8px; }
          .payment-box { flex: 1; border: 1px solid #ccc; padding: 10px; font-size: 9pt; color: #444; line-height: 1.7; }
          .legal-totals { width: 190px; border: 1px solid #ccc; }
          .legal-totals-row { display: flex; justify-content: space-between; padding: 8px 10px; border-bottom: 1px solid #ccc; font-size: 10pt; }
          .legal-totals-row:last-child { border-bottom: none; }

          .bank-section { margin-top: 20px; padding: 10px 12px; background: #f0f9ff; border-left: 3px solid #2563eb; border-radius: 0 4px 4px 0; }
          .bank-label { font-size: 8pt; font-weight: bold; color: #0369a1; margin-bottom: 4px; text-transform: uppercase; }
          .bank-text { font-family: 'Courier New', monospace; font-size: 9pt; color: #0c4a6e; }

          .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 7.5pt; color: #94a3b8; line-height: 1.6; }
          .footer-legal { margin-top: 24px; padding-top: 8px; border-top: 1px solid #ccc; font-size: 7.5pt; color: #666; text-align: center; }

          .notes-box { margin-top: 16px; padding: 10px; background: #f8f8f8; border-radius: 4px; font-size: 9pt; color: #555; }
          .notes-label { font-weight: bold; margin-bottom: 4px; font-size: 8pt; text-transform: uppercase; color: #999; }
          .clearfix::after { content: ''; display: table; clear: both; }
        `}</style>
      </head>
      <body>
        <PrintButton invoiceNumber={inv.invoice_number} />

        <div className="screen-spacer" />

        <div className="page">

          {isLegal ? (
            <div className="page-body">
              {/* En-tête */}
              <div className="header">
                <div>
                  {prof.logo_url
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={prof.logo_url} alt="logo" style={{ height: 90, maxWidth: 220, objectFit: 'contain', marginBottom: 8 }} />
                    : <div className="company-name">{prof.company_name}</div>
                  }
                  {prof.logo_url && <div className="company-name" style={{ fontSize: '11pt' }}>{prof.company_name}</div>}
                  {prof.address && <div className="company-addr">{prof.address}</div>}
                  {prof.city && <div className="company-addr">{prof.zip_code} {prof.city}</div>}
                  {prof.siret && <div className="company-addr">SIRET : {prof.siret}</div>}
                  {prof.tva_number && <div className="company-addr">N° TVA : {prof.tva_number}</div>}
                  {prof.email && <div className="company-addr">{prof.email}</div>}
                  {prof.phone && <div className="company-addr">{prof.phone}</div>}
                </div>
                <div className="title-block">
                  <div className="invoice-title">{typeLabel} {inv.invoice_number}</div>
                  <div className="invoice-date">Le {fmtDate(inv.issue_date)}</div>
                </div>
              </div>

              {/* Client encadré à droite */}
              <div className="clearfix">
                <div className="client-box right">
                  <div className="client-name">{inv.clients?.name}</div>
                  {inv.clients?.address && <div>{inv.clients.address}</div>}
                  {inv.clients?.city && <div>{inv.clients.zip_code} {inv.clients.city}</div>}
                  {inv.clients?.siret && <div>N° Siren : {inv.clients.siret.slice(0, 9)}</div>}
                </div>
              </div>

              {/* Tableau des prestations */}
              <table className="table-legal" style={{ marginTop: 16 }}>
                <thead>
                  <tr>
                    <th style={{ width: '60%' }}>Description</th>
                    <th style={{ textAlign: 'right' }}>Qté</th>
                    <th style={{ textAlign: 'right' }}>TVA</th>
                    <th style={{ textAlign: 'right' }}>Total HT</th>
                  </tr>
                </thead>
                {lines.map(line => (
                  <tbody key={line.id}>
                    {line.title && (
                      <tr className="title-row">
                        <td colSpan={4} style={{ textAlign: 'left' }}>{line.title}</td>
                      </tr>
                    )}
                    <tr>
                      <td>{line.description}</td>
                      <td style={{ textAlign: 'right', fontWeight: 'normal' }}>{line.quantity} {line.unit}</td>
                      <td style={{ textAlign: 'right', fontWeight: 'normal' }}>{line.tva_rate} %</td>
                      <td>{fmt(line.total_ht)}</td>
                    </tr>
                  </tbody>
                ))}
              </table>

              {/* Bloc conditions + totaux — juste après le tableau */}
              <div className="legal-bottom" style={{ marginTop: 16 }}>
                <div className="payment-box">
                  {inv.due_date && <p>La présente facture sera payable au plus tard le <strong>{fmtDate(inv.due_date)}</strong>.</p>}
                  {!prof.tva_number && <p style={{ marginTop: 6 }}>TVA non applicable, article 293 B du Code général des impôts.</p>}
                  {prof.iban && <p style={{ marginTop: 8 }}><strong>Modalités et conditions de règlement :</strong><br />Par virement : {prof.iban}</p>}
                  {inv.payment_terms && <p style={{ marginTop: 6 }}>{inv.payment_terms}</p>}
                  {prof.payment_conditions && <p style={{ marginTop: 8, fontSize: '8.5pt' }}>{prof.payment_conditions}</p>}
                </div>
                <div className="legal-totals">
                  <div className="legal-totals-row"><span>Total HT</span><strong>{fmt(inv.subtotal_ht)}</strong></div>
                  {(() => {
                    const byRate: Record<number, number> = {}
                    lines.forEach(l => {
                      if (l.tva_rate > 0) byRate[l.tva_rate] = (byRate[l.tva_rate] ?? 0) + l.total_ht * (l.tva_rate / 100)
                    })
                    return Object.entries(byRate).sort().map(([rate, amount]) => (
                      <div key={rate} className="legal-totals-row"><span>TVA {rate} %</span><strong>{fmt(amount)}</strong></div>
                    ))
                  })()}
                  {inv.discount > 0 && <div className="legal-totals-row"><span>Remise</span><strong>- {fmt(inv.discount)}</strong></div>}
                  <div className="legal-totals-row" style={{ fontWeight: 'bold', borderTop: '2px solid #ccc' }}><span>Total TTC</span><strong>{fmt(inv.total_ttc)}</strong></div>
                </div>
              </div>

              {/* Bon pour accord — uniquement sur les devis */}
              {inv.type === 'quote' && (
                <div style={{ marginTop: 20, pageBreakInside: 'avoid', breakInside: 'avoid', display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{ width: 160, border: '1px solid #ccc', padding: '5px 8px' }}>
                    <p style={{ fontSize: '7pt', fontWeight: 'bold', textTransform: 'uppercase', color: '#555', letterSpacing: '0.5px', marginBottom: 2 }}>Bon pour accord</p>
                    <p style={{ fontSize: '7.5pt' }}>{inv.clients?.name}</p>
                    <p style={{ fontSize: '7pt', color: '#777', marginTop: 2 }}>Date : ______________</p>
                    <div style={{ marginTop: 14, borderTop: '1px solid #bbb', paddingTop: 2 }}>
                      <p style={{ fontSize: '7pt', color: '#777' }}>Signature</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer — tout en bas de la page A4 */}
              <div className="page-bottom">
                <div className="footer-legal">
                  {prof.company_name} — {prof.legal_form}
                  {prof.siret && ` — N° Siren : ${prof.siret.slice(0, 9)} — R.C.S. ${prof.city?.toUpperCase() ?? ''} ${prof.siret.slice(0, 9)}`}
                </div>
              </div>
            </div>
          ) : (
            <div className="page-body">
              <div className="header">
                <div>
                  {prof.logo_url
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={prof.logo_url} alt="logo" style={{ height: 90, maxWidth: 220, objectFit: 'contain', marginBottom: 8 }} />
                    : <div className="company-name" style={{ color: '#2563eb' }}>{prof.company_name}</div>
                  }
                  {prof.address && <div className="company-addr">{prof.address}</div>}
                  {prof.city && <div className="company-addr">{prof.zip_code} {prof.city}</div>}
                  {prof.siret && <div className="company-addr">SIRET : {prof.siret}</div>}
                  {prof.tva_number && <div className="company-addr">TVA : {prof.tva_number}</div>}
                </div>
                <div className="title-block">
                  <div className="invoice-title" style={{ color: '#2563eb', fontSize: '20pt' }}>{typeLabel}</div>
                  <div style={{ fontSize: '12pt', fontWeight: 600, marginTop: 2 }}>{inv.invoice_number}</div>
                  <div className="invoice-date">Émise le {fmtDate(inv.issue_date)}</div>
                  {inv.due_date && <div className="invoice-date">Échéance : {fmtDate(inv.due_date)}</div>}
                </div>
              </div>

              <div className="accent" />

              <div className="addresses">
                <div className="addr-block">
                  <div className="addr-label">Émetteur</div>
                  <div className="addr-name">{prof.company_name}</div>
                  {prof.address && <div className="addr-text">{prof.address}</div>}
                  {prof.city && <div className="addr-text">{prof.zip_code} {prof.city}</div>}
                  {prof.email && <div className="addr-text">{prof.email}</div>}
                  {prof.phone && <div className="addr-text">{prof.phone}</div>}
                </div>
                <div className="addr-block">
                  <div className="addr-label">Client</div>
                  <div className="addr-name">{inv.clients?.name}</div>
                  {inv.clients?.address && <div className="addr-text">{inv.clients.address}</div>}
                  {inv.clients?.city && <div className="addr-text">{inv.clients.zip_code} {inv.clients.city}</div>}
                  {inv.clients?.email && <div className="addr-text">{inv.clients.email}</div>}
                  {inv.clients?.siret && <div className="addr-text">SIRET : {inv.clients.siret}</div>}
                  {inv.clients?.tva_number && <div className="addr-text">TVA : {inv.clients.tva_number}</div>}
                </div>
              </div>

              <div className="meta-row">
                <div className="meta-item">
                  <div className="meta-label">Date d&apos;émission</div>
                  <div className="meta-value">{fmtDate(inv.issue_date)}</div>
                </div>
                {inv.due_date && (
                  <div className="meta-item">
                    <div className="meta-label">Échéance</div>
                    <div className="meta-value">{fmtDate(inv.due_date)}</div>
                  </div>
                )}
                {inv.payment_terms && (
                  <div className="meta-item">
                    <div className="meta-label">Conditions</div>
                    <div className="meta-value">{inv.payment_terms}</div>
                  </div>
                )}
              </div>

              <table className="table-modern">
                <thead>
                  <tr>
                    <th style={{ width: '40%', textAlign: 'left' }}>Description</th>
                    <th>Qté</th>
                    <th>PU HT</th>
                    <th>TVA</th>
                    <th>Total HT</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map(line => (
                    <tr key={line.id}>
                      <td>{line.description}</td>
                      <td style={{ textAlign: 'right' }}>{line.quantity} {line.unit}</td>
                      <td style={{ textAlign: 'right' }}>{fmt(line.unit_price)}</td>
                      <td style={{ textAlign: 'right' }}>{line.tva_rate}%</td>
                      <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{fmt(line.total_ht)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="totals-wrap">
                <div className="totals-box">
                  <div className="totals-row"><span>Sous-total HT</span><span>{fmt(inv.subtotal_ht)}</span></div>
                  {inv.tva_amount > 0 && <div className="totals-row"><span>TVA</span><span>{fmt(inv.tva_amount)}</span></div>}
                  {inv.discount > 0 && <div className="totals-row"><span>Remise</span><span>-{inv.discount}%</span></div>}
                  <div className="totals-final"><span>Total TTC</span><span>{fmt(inv.total_ttc)}</span></div>
                </div>
              </div>

              {/* Bas de page toujours en bas */}
              <div className="page-bottom">
                {inv.notes && (
                  <div className="notes-box">
                    <div className="notes-label">Notes</div>
                    {inv.notes}
                  </div>
                )}

                {(prof.iban || prof.bic) && (
                  <div className="bank-section">
                    <div className="bank-label">Coordonnées bancaires</div>
                    {prof.iban && <div className="bank-text">IBAN : {prof.iban}</div>}
                    {prof.bic && <div className="bank-text">BIC  : {prof.bic}</div>}
                  </div>
                )}

                {inv.footer_text && (
                  <div className="footer">{inv.footer_text}</div>
                )}
              </div>
            </div>
          )}
        </div>
      </body>
    </html>
  )
}
