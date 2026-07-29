import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer'
import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'

const styles = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 10, padding: 50, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30, borderBottomWidth: 2, borderBottomColor: '#374151', paddingBottom: 16 },
  companyName: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: '#374151' },
  companyInfo: { fontSize: 9, color: '#6b7280', lineHeight: 1.5, marginTop: 4 },
  invoiceTitle: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: '#374151', textAlign: 'right' },
  invoiceNumber: { fontSize: 10, color: '#6b7280', textAlign: 'right', marginTop: 4 },
  clientSection: { marginBottom: 20 },
  clientLabel: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#374151', marginBottom: 4 },
  clientName: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: '#374151' },
  clientText: { fontSize: 9, color: '#6b7280', lineHeight: 1.5 },
  dates: { flexDirection: 'row', justifyContent: 'flex-end', gap: 30, marginBottom: 20 },
  dateItem: { alignItems: 'flex-end' },
  dateLabel: { fontSize: 8, color: '#9ca3af', fontFamily: 'Helvetica-Bold' },
  dateValue: { fontSize: 10, color: '#374151' },
  tableHeader: { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#374151', paddingVertical: 6, paddingHorizontal: 4, marginBottom: 1 },
  tableHeaderText: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: '#374151' },
  tableRow: { flexDirection: 'row', paddingVertical: 5, paddingHorizontal: 4, borderBottomWidth: 0.5, borderBottomColor: '#e5e7eb' },
  col_desc: { flex: 3 },
  col_qty: { width: 55, textAlign: 'right' },
  col_pu: { width: 70, textAlign: 'right' },
  col_tva: { width: 45, textAlign: 'right' },
  col_total: { width: 75, textAlign: 'right' },
  cellText: { fontSize: 9, color: '#4b5563' },
  totalsSection: { marginTop: 20, flexDirection: 'row', justifyContent: 'flex-end' },
  totalsBox: { width: 200 },
  totalsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  totalsRowFinal: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1.5, borderTopColor: '#374151', marginTop: 4 },
  totalsLabel: { fontSize: 9, color: '#6b7280' },
  totalsValue: { fontSize: 9, color: '#374151' },
  totalsFinalLabel: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: '#374151' },
  totalsFinalValue: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: '#374151' },
  footer: { marginTop: 'auto', paddingTop: 16, borderTopWidth: 0.5, borderTopColor: '#d1d5db' },
  footerText: { fontSize: 7, color: '#9ca3af', lineHeight: 1.5 },
})

function formatEUR(n: number) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n) }
function formatDate(d: string) { return new Intl.DateTimeFormat('fr-FR').format(new Date(d)) }

export default function InvoiceTemplateClassic({ invoice, profile }: { invoice: InvoiceWithLines; profile: UserProfile }) {
  const lines = invoice.invoice_lines?.sort((a, b) => a.position - b.position) ?? []
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.companyName}>{profile.company_name}</Text>
            <Text style={styles.companyInfo}>
              {[profile.address, profile.city && `${profile.zip_code} ${profile.city}`, profile.email, profile.phone, profile.siret && `SIRET : ${profile.siret}`].filter(Boolean).join('\n')}
            </Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>{invoice.type === 'quote' ? 'DEVIS' : 'FACTURE'}</Text>
            <Text style={styles.invoiceNumber}>{invoice.invoice_number}</Text>
          </View>
        </View>

        <View style={styles.clientSection}>
          <Text style={styles.clientLabel}>FACTURER À :</Text>
          <Text style={styles.clientName}>{invoice.clients.name}</Text>
          <Text style={styles.clientText}>
            {[invoice.clients.address, invoice.clients.city && `${invoice.clients.zip_code} ${invoice.clients.city}`, invoice.clients.email].filter(Boolean).join('\n')}
          </Text>
        </View>

        <View style={styles.dates}>
          <View style={styles.dateItem}>
            <Text style={styles.dateLabel}>DATE D'ÉMISSION</Text>
            <Text style={styles.dateValue}>{formatDate(invoice.issue_date)}</Text>
          </View>
          {invoice.due_date && (
            <View style={styles.dateItem}>
              <Text style={styles.dateLabel}>ÉCHÉANCE</Text>
              <Text style={styles.dateValue}>{formatDate(invoice.due_date)}</Text>
            </View>
          )}
        </View>

        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, styles.col_desc]}>Description</Text>
          <Text style={[styles.tableHeaderText, styles.col_qty]}>Qté</Text>
          <Text style={[styles.tableHeaderText, styles.col_pu]}>PU HT</Text>
          <Text style={[styles.tableHeaderText, styles.col_tva]}>TVA</Text>
          <Text style={[styles.tableHeaderText, styles.col_total]}>Total HT</Text>
        </View>

        {lines.map((line) => (
          <View key={line.id} style={styles.tableRow}>
            <Text style={[styles.cellText, styles.col_desc]}>{line.description}</Text>
            <Text style={[styles.cellText, styles.col_qty]}>{line.quantity} {line.unit}</Text>
            <Text style={[styles.cellText, styles.col_pu]}>{formatEUR(line.unit_price)}</Text>
            <Text style={[styles.cellText, styles.col_tva]}>{line.tva_rate}%</Text>
            <Text style={[styles.cellText, styles.col_total]}>{formatEUR(line.total_ht)}</Text>
          </View>
        ))}

        <View style={styles.totalsSection}>
          <View style={styles.totalsBox}>
            <View style={styles.totalsRow}><Text style={styles.totalsLabel}>Sous-total HT</Text><Text style={styles.totalsValue}>{formatEUR(invoice.subtotal_ht)}</Text></View>
            {invoice.tva_amount > 0 && <View style={styles.totalsRow}><Text style={styles.totalsLabel}>TVA</Text><Text style={styles.totalsValue}>{formatEUR(invoice.tva_amount)}</Text></View>}
            {invoice.discount > 0 && <View style={styles.totalsRow}><Text style={styles.totalsLabel}>Remise</Text><Text style={styles.totalsValue}>- {formatEUR(invoice.discount)}</Text></View>}
            <View style={styles.totalsRowFinal}><Text style={styles.totalsFinalLabel}>Total TTC</Text><Text style={styles.totalsFinalValue}>{formatEUR(invoice.total_ttc)}</Text></View>
          </View>
        </View>

        {(profile.iban || profile.bic) && (
          <View style={{ marginTop: 20, padding: 10, borderWidth: 0.5, borderColor: '#d1d5db', borderRadius: 4 }}>
            <Text style={{ fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#374151', marginBottom: 4 }}>COORDONNÉES BANCAIRES</Text>
            {profile.iban && <Text style={{ fontSize: 9, fontFamily: 'Courier', color: '#374151' }}>IBAN : {profile.iban}</Text>}
            {profile.bic && <Text style={{ fontSize: 9, fontFamily: 'Courier', color: '#374151' }}>BIC  : {profile.bic}</Text>}
          </View>
        )}

        {invoice.footer_text && (
          <View style={styles.footer}><Text style={styles.footerText}>{invoice.footer_text}</Text></View>
        )}
      </Page>
    </Document>
  )
}
