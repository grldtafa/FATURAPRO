import { Badge } from '@/components/ui/badge'
import type { InvoiceStatus } from '@/types/invoice'

const STATUS_CONFIG: Record<
  InvoiceStatus,
  { label: string; variant: 'success' | 'warning' | 'destructive' | 'info' | 'muted' | 'outline' }
> = {
  draft: { label: 'Brouillon', variant: 'muted' },
  sent: { label: 'Envoyée', variant: 'info' },
  paid: { label: 'Payée', variant: 'success' },
  overdue: { label: 'En retard', variant: 'destructive' },
  cancelled: { label: 'Annulée', variant: 'muted' },
  accepted: { label: 'Accepté', variant: 'success' },
  refused: { label: 'Refusé', variant: 'destructive' },
  expired: { label: 'Expiré', variant: 'outline' },
}

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  const config = STATUS_CONFIG[status] ?? { label: status, variant: 'muted' as const }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
