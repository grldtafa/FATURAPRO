import { TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils/formatters'

interface KPICardsProps {
  caMonth: number
  invoicesPending: number
  invoicesPaid: number
  totalOverdue: number
}

export default function KPICards({
  caMonth,
  invoicesPending,
  invoicesPaid,
  totalOverdue,
}: KPICardsProps) {
  const cards = [
    {
      label: 'CA du mois',
      value: formatCurrency(caMonth),
      icon: TrendingUp,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Factures en attente',
      value: formatCurrency(invoicesPending),
      icon: Clock,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50',
    },
    {
      label: 'Factures payées',
      value: formatCurrency(invoicesPaid),
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      label: 'Total impayé',
      value: formatCurrency(totalOverdue),
      icon: AlertCircle,
      color: totalOverdue > 0 ? 'text-red-600' : 'text-gray-400',
      bg: totalOverdue > 0 ? 'bg-red-50' : 'bg-gray-50',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, color, bg }) => (
        <Card key={label}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
              </div>
              <div className={`${bg} p-2 rounded-lg`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
