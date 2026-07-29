import { Resend } from 'resend'
import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'
import { formatCurrency } from '@/lib/utils/formatters'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendInvoiceEmail(
  invoice: InvoiceWithLines,
  profile: UserProfile,
  pdfBuffer: Buffer
): Promise<void> {
  const subject =
    `Facture ${invoice.invoice_number} de ${profile.company_name} — ` +
    `${formatCurrency(invoice.total_ttc)}`

  const htmlBody = `
    <!DOCTYPE html>
    <html lang="fr">
    <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
      <div style="border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px;">
        <h1 style="color: #2563eb; margin: 0; font-size: 24px;">${profile.company_name}</h1>
      </div>

      <p>Bonjour,</p>

      <p>Veuillez trouver ci-joint la facture <strong>${invoice.invoice_number}</strong>
      d'un montant de <strong>${formatCurrency(invoice.total_ttc)}</strong>.</p>

      ${invoice.due_date ? `<p>Date d'échéance : <strong>${new Intl.DateTimeFormat('fr-FR').format(new Date(invoice.due_date))}</strong></p>` : ''}

      ${invoice.payment_terms ? `<p>Conditions de paiement : ${invoice.payment_terms}</p>` : ''}

      ${profile.iban ? `
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin: 20px 0;">
          <p style="margin: 0 0 8px 0; font-weight: bold; color: #475569;">Coordonnées bancaires</p>
          <p style="margin: 0; font-family: monospace;">IBAN : ${profile.iban}</p>
          ${profile.bic ? `<p style="margin: 4px 0 0 0; font-family: monospace;">BIC : ${profile.bic}</p>` : ''}
        </div>
      ` : ''}

      <p>La facture est également disponible en pièce jointe à cet email.</p>

      <p>Cordialement,<br><strong>${profile.company_name}</strong></p>

      ${profile.email ? `<p style="color: #64748b; font-size: 12px;">${profile.email}${profile.phone ? ` | ${profile.phone}` : ''}</p>` : ''}
    </body>
    </html>
  `

  const { error } = await resend.emails.send({
    from: `${profile.company_name} <noreply@faturapro.fr>`,
    to: [invoice.clients.email ?? ''],
    subject,
    html: htmlBody,
    attachments: [
      {
        filename: `${invoice.invoice_number}.pdf`,
        content: pdfBuffer.toString('base64'),
      },
    ],
  })

  if (error) throw new Error(`Email sending failed: ${error.message}`)
}
