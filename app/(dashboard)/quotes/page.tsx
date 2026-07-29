'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import InvoiceTable from '@/components/invoice/InvoiceTable'
import { getInvoicesWithClient, deleteInvoice, duplicateInvoice } from '@/lib/storage'
import type { InvoiceWithClient } from '@/types/invoice'

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<InvoiceWithClient[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setQuotes(getInvoicesWithClient('quote'))
    setLoading(false)
  }, [])

  function handleDelete(id: string) {
    if (!confirm('Supprimer ce devis ?')) return
    deleteInvoice(id)
    setQuotes((prev) => prev.filter((q) => q.id !== id))
  }

  function handleDuplicate(id: string) {
    const dup = duplicateInvoice(id)
    if (dup) {
      const client = quotes.find((q) => q.id === id)?.clients
      setQuotes((prev) => [{ ...dup, clients: client! }, ...prev])
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Devis</h1>
          <p className="text-sm text-gray-500 mt-1">{quotes.length} devis</p>
        </div>
        <Link href="/invoices/new?type=quote">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau devis
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Chargement…</div>
      ) : (
        <InvoiceTable invoices={quotes} onDelete={handleDelete} onDuplicate={handleDuplicate} />
      )}
    </div>
  )
}
