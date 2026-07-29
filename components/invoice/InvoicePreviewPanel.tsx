'use client'

import InvoicePreviewHTML from '@/components/invoice/InvoicePreviewHTML'
import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'

interface Props {
  invoice: InvoiceWithLines
  profile: UserProfile
}

export default function InvoicePreviewPanel({ invoice, profile }: Props) {
  return <InvoicePreviewHTML invoice={invoice} profile={profile} />
}
