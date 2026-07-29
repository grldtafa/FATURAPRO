'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import InvoiceTable from '@/components/invoice/InvoiceTable'
import { getInvoicesWithClient, deleteInvoice, duplicateInvoice } from '@/lib/storage'
import type { InvoiceWithClient } from '@/types/invoice'

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tous les statuts' },
  { value: 'draft', label: 'Brouillon' },
  { value: 'sent', label: 'Envoyée' },
  { value: 'paid', label: 'Payée' },
  { value: 'overdue', label: 'En retard' },
  { value: 'cancelled', label: 'Annulée' },
]

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceWithClient[]>([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setInvoices(getInvoicesWithClient('invoice'))
    setLoading(false)
  }, [])

  function handleDelete(id: string) {
    if (!confirm('Supprimer cette facture ?')) return
    deleteInvoice(id)
    setInvoices((prev) => prev.filter((inv) => inv.id !== id))
  }

  function handleDuplicate(id: string) {
    const dup = duplicateInvoice(id)
    if (dup) {
      const client = invoices.find((inv) => inv.id === id)?.clients
      setInvoices((prev) => [{ ...dup, clients: client! }, ...prev])
    }
  }

  const filtered = invoices.filter((inv) => {
    const matchSearch =
      !search ||
      inv.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
      inv.clients?.name?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = status === 'all' || inv.status === status
    return matchSearch && matchStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Factures</h1>
          <p className="text-sm text-gray-500 mt-1">{invoices.length} facture{invoices.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/invoices/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Nouvelle facture</span>
            <span className="sm:hidden">Nouveau</span>
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Rechercher…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-full"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Chargement…</div>
      ) : (
        <InvoiceTable invoices={filtered} onDelete={handleDelete} onDuplicate={handleDuplicate} />
      )}
    </div>
  )
}
