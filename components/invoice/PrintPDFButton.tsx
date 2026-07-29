'use client'

import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PrintPDFButtonProps {
  invoiceId?: string
}

export default function PrintPDFButton({ invoiceId }: PrintPDFButtonProps) {
  function handleClick() {
    if (invoiceId) {
      window.open(`/invoices/${invoiceId}/print`, '_blank')
    } else {
      window.print()
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick}>
      <Download className="mr-1.5 h-3.5 w-3.5" />
      PDF
    </Button>
  )
}
