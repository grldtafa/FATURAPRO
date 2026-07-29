'use client'

import { useEffect } from 'react'

export default function PrintButton({ invoiceNumber }: { invoiceNumber: string }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      document.title = invoiceNumber
      window.print()
    }, 500)
    return () => clearTimeout(timer)
  }, [invoiceNumber])

  return null
}
