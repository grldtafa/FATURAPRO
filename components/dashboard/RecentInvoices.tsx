import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/invoice/StatusBadge'
import { formatCurrency, formatDate } from '@/lib/utils/formatters'
import type { InvoiceWithClient } from '@/types/invoice'

interface RecentInvoicesProps {
  invoices: InvoiceWithClient[]
}

export default function RecentInvoices({ invoices }: RecentInvoicesProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Dernières factures</CardTitle>
        <Link href="/invoices" className="text-sm text-blue-600 hover:underline">
          Voir tout
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {invoices.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">Aucune facture pour l&apos;instant</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {invoices.map((inv) => (
              <Link
                key={inv.id}
                href={`/invoices/${inv.id}`}
                className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{inv.invoice_number}</p>
                  <p className="text-xs text-gray-500">{inv.clients?.name}</p>
                </div>
                <div className="text-right flex items-center gap-3">
                  <StatusBadge status={inv.status} />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {formatCurrency(inv.total_ttc)}
                    </p>
                    <p className="text-xs text-gray-400">{formatDate(inv.issue_date)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
