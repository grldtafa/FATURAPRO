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
    padding: 40,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 40,
    objectFit: 'contain',
  },
  companyName: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#2563eb',
  },
  invoiceTitle: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
    textAlign: 'right',
  },
  invoiceNumber: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'right',
    marginTop: 4,
  },
  accentLine: {
    height: 3,
    backgroundColor: '#2563eb',
    marginBottom: 24,
    borderRadius: 2,
  },
  addressSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  addressBlock: {
    width: '45%',
  },
  addressLabel: {
    fontSize: 8,
    color: '#94a3b8',
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  addressName: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
    marginBottom: 3,
  },
  addressText: {
    fontSize: 9,
    color: '#475569',
    lineHeight: 1.5,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 24,
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 6,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 8,
    color: '#94a3b8',
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  metaValue: {
    fontSize: 10,
    color: '#1e293b',
    fontFamily: 'Helvetica-Bold',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    padding: '8 10',
    borderRadius: 4,
    marginBottom: 2,
  },
  tableHeaderText: {
    color: '#ffffff',
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    padding: '7 10',
  },
  tableRowAlt: {
    backgroundColor: '#f8fafc',
  },
  col_desc: { flex: 3 },
  col_qty: { width: 50, textAlign: 'right' },
  col_pu: { width: 70, textAlign: 'right' },
  col_tva: { width: 45, textAlign: 'right' },
  col_total: { width: 75, textAlign: 'right' },
  cellText: { fontSize: 9, color: '#475569' },
  totalsSection: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  totalsBox: {
    width: 220,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  totalsRowFinal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#2563eb',
    borderRadius: 4,
    marginTop: 4,
  },
  totalsLabel: { fontSize: 9, color: '#64748b' },
  totalsValue: { fontSize: 9, color: '#1e293b' },
  totalsFinalLabel: { fontSize: 11, color: '#ffffff', fontFamily: 'Helvetica-Bold' },
  totalsFinalValue: { fontSize: 11, color: '#ffffff', fontFamily: 'Helvetica-Bold' },
  bankSection: {
    marginTop: 24,
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#2563eb',
  },
  bankLabel: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#0369a1', marginBottom: 4 },
  bankText: { fontSize: 9, color: '#0c4a6e', fontFamily: 'Courier' },
  footer: {
    marginTop: 'auto',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  footerText: { fontSize: 7, color: '#94a3b8', lineHeight: 1.6 },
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

export default function InvoiceTemplateModern({ invoice, profile }: Props) {
  const lines = invoice.invoice_lines?.sort((a, b) => a.position - b.position) ?? []

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            {profile.logo_url ? (
              <Image src={profile.logo_url} style={styles.logo} />
            ) : (
              <Text style={styles.companyName}>{profile.company_name}</Text>
            )}
            {profile.logo_url && (
              <Text style={{ fontSize: 11, fontFamily: 'Helvetica-Bold', color: '#1e293b', marginTop: 4 }}>
                {profile.company_name}
              </Text>
            )}
          </View>
          <View>
            <Text style={styles.invoiceTitle}>
              {invoice.type === 'quote' ? 'DEVIS' : invoice.type === 'credit_note' ? 'AVOIR' : 'FACTURE'}
            </Text>
            <Text style={styles.invoiceNumber}>{invoice.invoice_number}</Text>
          </View>
        </View>

        {/* Blue accent line */}
        <View style={styles.accentLine} />

        {/* Addresses */}
        <View style={styles.addressSection}>
          <View style={styles.addressBlock}>
            <Text style={styles.addressLabel}>Émetteur</Text>
            <Text style={styles.addressName}>{profile.company_name}</Text>
            {profile.address && <Text style={styles.addressText}>{profile.address}</Text>}
            {profile.city && (
              <Text style={styles.addressText}>{profile.zip_code} {profile.city}</Text>
            )}
            {profile.email && <Text style={styles.addressText}>{profile.email}</Text>}
            {profile.phone && <Text style={styles.addressText}>{profile.phone}</Text>}
            {profile.siret && <Text style={styles.addressText}>SIRET : {profile.siret}</Text>}
            {profile.tva_number && (
              <Text style={styles.addressText}>TVA : {profile.tva_number}</Text>
            )}
          </View>
          <View style={styles.addressBlock}>
            <Text style={styles.addressLabel}>Client</Text>
            <Text style={styles.addressName}>{invoice.clients.name}</Text>
            {invoice.clients.address && (
              <Text style={styles.addressText}>{invoice.clients.address}</Text>
            )}
            {invoice.clients.city && (
              <Text style={styles.addressText}>
                {invoice.clients.zip_code} {invoice.clients.city}
              </Text>
            )}
            {invoice.clients.email && (
              <Text style={styles.addressText}>{invoice.clients.email}</Text>
            )}
            {invoice.clients.tva_number && (
              <Text style={styles.addressText}>TVA : {invoice.clients.tva_number}</Text>
            )}
          </View>
        </View>

        {/* Meta */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Date d'émission</Text>
            <Text style={styles.metaValue}>{formatDate(invoice.issue_date)}</Text>
          </View>
          {invoice.due_date && (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Échéance</Text>
              <Text style={styles.metaValue}>{formatDate(invoice.due_date)}</Text>
            </View>
          )}
          {invoice.payment_terms && (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Conditions</Text>
              <Text style={styles.metaValue}>{invoice.payment_terms}</Text>
            </View>
          )}
        </View>

        {/* Table header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, styles.col_desc]}>Description</Text>
          <Text style={[styles.tableHeaderText, styles.col_qty]}>Qté</Text>
          <Text style={[styles.tableHeaderText, styles.col_pu]}>PU HT</Text>
          <Text style={[styles.tableHeaderText, styles.col_tva]}>TVA</Text>
          <Text style={[styles.tableHeaderText, styles.col_total]}>Total HT</Text>
        </View>

        {/* Lines */}
        {lines.map((line, i) => (
          <View key={line.id} style={[styles.tableRow, i % 2 === 1 ? styles.tableRowAlt : {}]}>
            <Text style={[styles.cellText, styles.col_desc]}>{line.description}</Text>
            <Text style={[styles.cellText, styles.col_qty]}>
              {line.quantity} {line.unit}
            </Text>
            <Text style={[styles.cellText, styles.col_pu]}>{formatEUR(line.unit_price)}</Text>
            <Text style={[styles.cellText, styles.col_tva]}>{line.tva_rate}%</Text>
            <Text style={[styles.cellText, styles.col_total, { fontFamily: 'Helvetica-Bold' }]}>
              {formatEUR(line.total_ht)}
            </Text>
          </View>
        ))}

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalsBox}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Sous-total HT</Text>
              <Text style={styles.totalsValue}>{formatEUR(invoice.subtotal_ht)}</Text>
            </View>
            {invoice.tva_amount > 0 && (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>TVA</Text>
                <Text style={styles.totalsValue}>{formatEUR(invoice.tva_amount)}</Text>
              </View>
            )}
            {invoice.discount > 0 && (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>Remise</Text>
                <Text style={styles.totalsValue}>- {formatEUR(invoice.discount)}</Text>
              </View>
            )}
            <View style={styles.totalsRowFinal}>
              <Text style={styles.totalsFinalLabel}>Total TTC</Text>
              <Text style={styles.totalsFinalValue}>{formatEUR(invoice.total_ttc)}</Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        {invoice.notes && (
          <View style={{ marginTop: 16 }}>
            <Text style={{ fontSize: 8, color: '#94a3b8', fontFamily: 'Helvetica-Bold', marginBottom: 4 }}>
              NOTES
            </Text>
            <Text style={{ fontSize: 9, color: '#475569' }}>{invoice.notes}</Text>
          </View>
        )}

        {/* Bank details */}
        {(profile.iban || profile.bic) && (
          <View style={styles.bankSection}>
            <Text style={styles.bankLabel}>COORDONNÉES BANCAIRES</Text>
            {profile.iban && <Text style={styles.bankText}>IBAN : {profile.iban}</Text>}
            {profile.bic && <Text style={styles.bankText}>BIC  : {profile.bic}</Text>}
          </View>
        )}

        {/* Footer */}
        {invoice.footer_text && (
          <View style={styles.footer}>
            <Text style={styles.footerText}>{invoice.footer_text}</Text>
          </View>
        )}
      </Page>
    </Document>
  )
}
