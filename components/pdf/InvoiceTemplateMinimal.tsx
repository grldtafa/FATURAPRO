import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'

const styles = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 10, padding: 56, backgroundColor: '#fff', color: '#111' },
  company: { fontSize: 14, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
  companyMeta: { fontSize: 8, color: '#555', lineHeight: 1.5 },
  invoiceTitle: { fontSize: 28, fontFamily: 'Helvetica-Bold', marginTop: 24, marginBottom: 4 },
  invoiceNumber: { fontSize: 10, color: '#888', marginBottom: 24 },
  spacer: { height: 1, backgroundColor: '#e5e5e5', marginVertical: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  block: {},
  blockLabel: { fontSize: 8, color: '#999', marginBottom: 4, letterSpacing: 0.5 },
  blockValue: { fontSize: 10, lineHeight: 1.5 },
  blockBold: { fontFamily: 'Helvetica-Bold' },
  tableRow: { flexDirection: 'row', paddingVertical: 7, borderBottomWidth: 0.5, borderBottomColor: '#e5e5e5' },
  col_desc: { flex: 3, fontSize: 9 },
  col_qty: { width: 55, textAlign: 'right', fontSize: 9, color: '#555' },
  col_pu: { width: 70, textAlign: 'right', fontSize: 9, color: '#555' },
  col_total: { width: 80, textAlign: 'right', fontSize: 9 },
  totalsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  totalsLabel: { fontSize: 9, color: '#555' },
  totalsValue: { fontSize: 9 },
  totalFinalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  totalFinalLabel: { fontSize: 12, fontFamily: 'Helvetica-Bold' },
  totalFinalValue: { fontSize: 12, fontFamily: 'Helvetica-Bold' },
  footer: { marginTop: 'auto', paddingTop: 16 },
  footerText: { fontSize: 7, color: '#aaa', lineHeight: 1.6 },
})

function fmt(n: number) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n) }
function fmtDate(d: string) { return new Intl.DateTimeFormat('fr-FR').format(new Date(d)) }

export default function InvoiceTemplateMinimal({ invoice, profile }: { invoice: InvoiceWithLines; profile: UserProfile }) {
  const lines = invoice.invoice_lines?.sort((a, b) => a.position - b.position) ?? []
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.company}>{profile.company_name}</Text>
        <Text style={styles.companyMeta}>
          {[profile.address, profile.city && `${profile.zip_code} ${profile.city}`, profile.email, profile.siret && `SIRET : ${profile.siret}`].filter(Boolean).join('  ·  ')}
        </Text>

        <Text style={styles.invoiceTitle}>{invoice.type === 'quote' ? 'Devis' : 'Facture'}</Text>
        <Text style={styles.invoiceNumber}>{invoice.invoice_number}</Text>

        <View style={styles.spacer} />

        <View style={styles.row}>
          <View style={styles.block}>
            <Text style={styles.blockLabel}>Client</Text>
            <Text style={[styles.blockValue, styles.blockBold]}>{invoice.clients.name}</Text>
            {invoice.clients.address && <Text style={styles.blockValue}>{invoice.clients.address}</Text>}
            {invoice.clients.city && <Text style={styles.blockValue}>{invoice.clients.zip_code} {invoice.clients.city}</Text>}
            {invoice.clients.email && <Text style={styles.blockValue}>{invoice.clients.email}</Text>}
          </View>
          <View style={[styles.block, { alignItems: 'flex-end' }]}>
            <Text style={styles.blockLabel}>Date</Text>
            <Text style={styles.blockValue}>{fmtDate(invoice.issue_date)}</Text>
            {invoice.due_date && (
              <>
                <Text style={[styles.blockLabel, { marginTop: 8 }]}>Échéance</Text>
                <Text style={styles.blockValue}>{fmtDate(invoice.due_date)}</Text>
              </>
            )}
          </View>
        </View>

        {/* Table */}
        <View style={[styles.tableRow, { borderBottomWidth: 1, borderBottomColor: '#111' }]}>
          <Text style={[styles.col_desc, { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#111' }]}>Description</Text>
          <Text style={[styles.col_qty, { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#111' }]}>Qté</Text>
          <Text style={[styles.col_pu, { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#111' }]}>PU HT</Text>
          <Text style={[styles.col_total, { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#111' }]}>Total HT</Text>
        </View>

        {lines.map((line) => (
          <View key={line.id} style={styles.tableRow}>
            <Text style={styles.col_desc}>{line.description}{'\n'}<Text style={{ color: '#888', fontSize: 8 }}>{line.quantity} {line.unit}</Text></Text>
            <Text style={styles.col_qty}>{line.quantity}</Text>
            <Text style={styles.col_pu}>{fmt(line.unit_price)}</Text>
            <Text style={styles.col_total}>{fmt(line.total_ht)}</Text>
          </View>
        ))}

        <View style={styles.spacer} />

        <View style={{ alignItems: 'flex-end' }}>
          <View style={{ width: 200 }}>
            <View style={styles.totalsRow}><Text style={styles.totalsLabel}>Sous-total HT</Text><Text style={styles.totalsValue}>{fmt(invoice.subtotal_ht)}</Text></View>
            {invoice.tva_amount > 0 && <View style={styles.totalsRow}><Text style={styles.totalsLabel}>TVA</Text><Text style={styles.totalsValue}>{fmt(invoice.tva_amount)}</Text></View>}
            {invoice.discount > 0 && <View style={styles.totalsRow}><Text style={styles.totalsLabel}>Remise</Text><Text style={styles.totalsValue}>-{fmt(invoice.discount)}</Text></View>}
          </View>
          <View style={[styles.spacer, { width: 200 }]} />
          <View style={{ width: 200 }}>
            <View style={styles.totalFinalRow}><Text style={styles.totalFinalLabel}>Total TTC</Text><Text style={styles.totalFinalValue}>{fmt(invoice.total_ttc)}</Text></View>
          </View>
        </View>

        {(profile.iban || profile.bic) && (
          <View style={{ marginTop: 20 }}>
            <Text style={{ fontSize: 8, color: '#999', marginBottom: 3 }}>Coordonnées bancaires</Text>
            {profile.iban && <Text style={{ fontSize: 9, fontFamily: 'Courier' }}>IBAN : {profile.iban}</Text>}
            {profile.bic && <Text style={{ fontSize: 9, fontFamily: 'Courier' }}>BIC  : {profile.bic}</Text>}
          </View>
        )}

        {invoice.footer_text && (
          <View style={styles.footer}><Text style={styles.footerText}>{invoice.footer_text}</Text></View>
        )}
      </Page>
    </Document>
  )
}
