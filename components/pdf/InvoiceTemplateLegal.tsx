import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer'
import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 10,
    paddingTop: 30,
    paddingBottom: 50,
    paddingHorizontal: 40,
    backgroundColor: '#ffffff',
    color: '#1a1a1a',
  },
  // ── Header ──────────────────────────────────────────
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  companyBlock: {
    flex: 1,
  },
  companyName: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 2,
  },
  companyText: {
    fontSize: 10,
    lineHeight: 1.5,
    color: '#333',
  },
  titleBlock: {
    alignItems: 'flex-end',
  },
  invoiceTitle: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: '#1a1a1a',
  },
  invoiceDate: {
    fontSize: 10,
    color: '#444',
    marginTop: 4,
  },
  // ── Client box ──────────────────────────────────────
  clientBox: {
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderColor: '#999',
    padding: 10,
    minWidth: 220,
    marginBottom: 20,
  },
  clientName: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 2,
  },
  clientText: {
    fontSize: 10,
    lineHeight: 1.5,
    color: '#333',
  },
  // ── Items table ─────────────────────────────────────
  table: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tableHeaderDesc: {
    flex: 1,
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
  },
  tableHeaderPrice: {
    width: 90,
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'right',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 10,
    paddingHorizontal: 10,
    minHeight: 36,
  },
  tableRowDesc: {
    flex: 1,
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  tableRowPrice: {
    width: 90,
    fontSize: 10,
    textAlign: 'right',
    color: '#333',
  },
  // ── Bottom section ───────────────────────────────────
  bottomSection: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  paymentBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    fontSize: 9,
    lineHeight: 1.6,
    color: '#333',
  },
  paymentBold: {
    fontFamily: 'Helvetica-Bold',
  },
  totalsBox: {
    width: 200,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  totalsRowLast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  totalsLabel: {
    fontSize: 10,
    color: '#333',
  },
  totalsValue: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  // ── Footer ───────────────────────────────────────────
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingTop: 6,
  },
  footerText: {
    fontSize: 7.5,
    color: '#666',
    textAlign: 'center',
    lineHeight: 1.5,
  },
})

function formatEUR(amount: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)
}
function formatDate(d: string): string {
  return new Intl.DateTimeFormat('fr-FR').format(new Date(d))
}

interface Props {
  invoice: InvoiceWithLines
  profile: UserProfile
}

export default function InvoiceTemplateLegal({ invoice, profile }: Props) {
  const lines = invoice.invoice_lines?.sort((a, b) => a.position - b.position) ?? []
  const typeLabel =
    invoice.type === 'quote' ? 'Devis' : invoice.type === 'credit_note' ? 'Avoir' : 'Facture'

  // Build payment conditions text
  const paymentParts: string[] = []
  if (invoice.due_date) {
    paymentParts.push(`La présente facture sera payable au plus tard le ${formatDate(invoice.due_date)}.`)
  }
  if (!profile.tva_number) {
    paymentParts.push('TVA non applicable, article 293 B du Code général des impôts.')
  }
  if (profile.iban) {
    paymentParts.push(`Modalités et conditions de règlement :\nPar virement : ${profile.iban}`)
  }
  if (invoice.payment_terms) {
    paymentParts.push(invoice.payment_terms)
  }
  paymentParts.push(
    `Passé ce délai, sans obligation d'envoi d'une relance, conformément à l'article L441-10 II du Code de Commerce il sera appliqué une pénalité calculée à un taux annuel de 10 %. Une indemnité forfaitaire pour frais de recouvrement de 40 € sera aussi exigible. Escompte pour paiement anticipé : néant.`
  )

  // Footer legal info
  const footerParts: string[] = []
  if (profile.company_name) footerParts.push(`${profile.company_name} - ${profile.legal_form}`)
  if (profile.siret) footerParts.push(`N° Siren : ${profile.siret.slice(0, 9)} - R.C.S. ${profile.city?.toUpperCase() ?? ''} ${profile.siret.slice(0, 9)}`)

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* Header: company left | title right */}
        <View style={styles.header}>
          <View style={styles.companyBlock}>
            {profile.logo_url ? (
              <Image src={profile.logo_url} style={{ width: 80, height: 36, objectFit: 'contain', marginBottom: 4 }} />
            ) : (
              <Text style={styles.companyName}>{profile.company_name}</Text>
            )}
            {profile.address && <Text style={styles.companyText}>{profile.address}</Text>}
            {profile.city && (
              <Text style={styles.companyText}>{profile.zip_code} {profile.city}</Text>
            )}
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.invoiceTitle}>{typeLabel} {invoice.invoice_number}</Text>
            <Text style={styles.invoiceDate}>Le {formatDate(invoice.issue_date)}</Text>
          </View>
        </View>

        {/* Client box — right aligned */}
        <View style={styles.clientBox}>
          <Text style={styles.clientName}>{invoice.clients.name}</Text>
          {invoice.clients.address && (
            <Text style={styles.clientText}>{invoice.clients.address}</Text>
          )}
          {invoice.clients.city && (
            <Text style={styles.clientText}>
              {invoice.clients.zip_code} {invoice.clients.city}
            </Text>
          )}
          {invoice.clients.siret && (
            <Text style={styles.clientText}>
              N° Siren : {invoice.clients.siret.slice(0, 9)}
            </Text>
          )}
          {invoice.clients.tva_number && (
            <Text style={styles.clientText}>N° TVA : {invoice.clients.tva_number}</Text>
          )}
        </View>

        {/* Items table */}
        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={styles.tableHeaderDesc}>Description</Text>
            <Text style={styles.tableHeaderPrice}>Prix</Text>
          </View>
          {lines.map((line) => (
            <View key={line.id} style={styles.tableRow}>
              <Text style={styles.tableRowDesc}>{line.description}</Text>
              <Text style={styles.tableRowPrice}>{formatEUR(line.total_ht)}</Text>
            </View>
          ))}
        </View>

        {/* Bottom: payment conditions (left) + totals (right) */}
        <View style={styles.bottomSection}>
          <View style={styles.paymentBox}>
            {paymentParts.map((part, i) => (
              <Text key={i} style={{ marginBottom: i < paymentParts.length - 1 ? 6 : 0 }}>
                {part}
              </Text>
            ))}
          </View>
          <View style={styles.totalsBox}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Total HT</Text>
              <Text style={styles.totalsValue}>{formatEUR(invoice.subtotal_ht)}</Text>
            </View>
            {invoice.tva_amount > 0 && (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>TVA</Text>
                <Text style={styles.totalsValue}>{formatEUR(invoice.tva_amount)}</Text>
              </View>
            )}
            <View style={styles.totalsRowLast}>
              <Text style={styles.totalsLabel}>Total TTC</Text>
              <Text style={styles.totalsValue}>{formatEUR(invoice.total_ttc)}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        {footerParts.length > 0 && (
          <View style={styles.footer}>
            <Text style={styles.footerText}>{footerParts.join(' - ')}</Text>
          </View>
        )}

      </Page>
    </Document>
  )
}
