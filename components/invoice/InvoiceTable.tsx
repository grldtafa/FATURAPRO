'use client'

import Link from 'next/link'
import { MoreHorizontal, FileText, Send, Trash2, Copy, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/invoice/StatusBadge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatCurrency, formatDate } from '@/lib/utils/formatters'
import type { InvoiceWithClient } from '@/types/invoice'

interface InvoiceTableProps {
  invoices: InvoiceWithClient[]
  onDelete?: (id: string) => void
  onDuplicate?: (id: string) => void
}

function ActionsMenu({ inv, onDelete, onDuplicate }: { inv: InvoiceWithClient; onDelete?: (id: string) => void; onDuplicate?: (id: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/invoices/${inv.id}`}>
            <FileText className="mr-2 h-4 w-4" />Voir / Modifier
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={`/api/invoices/${inv.id}/pdf`} download>
            <Download className="mr-2 h-4 w-4" />Télécharger PDF
          </a>
        </DropdownMenuItem>
        {inv.status === 'draft' && (
          <DropdownMenuItem asChild>
            <Link href={`/invoices/${inv.id}?action=send`}>
              <Send className="mr-2 h-4 w-4" />Envoyer par email
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => onDuplicate?.(inv.id)}>
          <Copy className="mr-2 h-4 w-4" />Dupliquer
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-red-600" onClick={() => onDelete?.(inv.id)}>
          <Trash2 className="mr-2 h-4 w-4" />Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function InvoiceTable({ invoices, onDelete, onDuplicate }: InvoiceTableProps) {
  if (invoices.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
        <FileText className="h-10 w-10 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">Aucune facture</p>
        <p className="text-sm text-gray-400 mt-1">Créez votre première facture pour commencer</p>
        <Link href="/invoices/new">
          <Button className="mt-4" size="sm">Créer une facture</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      {/* Vue mobile : cartes */}
      <div className="sm:hidden divide-y divide-gray-50">
        {invoices.map((inv) => (
          <div key={inv.id} className="px-4 py-3 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link href={`/invoices/${inv.id}`} className="font-semibold text-blue-600 text-sm hover:underline">
                  {inv.invoice_number}
                </Link>
                <StatusBadge status={inv.status} />
              </div>
              <p className="text-sm text-gray-700 mt-0.5 truncate">{inv.clients?.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{formatDate(inv.issue_date)}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-semibold text-gray-900 text-sm">{formatCurrency(inv.total_ttc)}</p>
              <div className="mt-1">
                <ActionsMenu inv={inv} onDelete={onDelete} onDuplicate={onDuplicate} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Vue desktop : tableau */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-4 py-3 font-medium text-gray-500">Numéro</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Client</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Date</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 hidden md:table-cell">Échéance</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Statut</th>
              <th className="text-right px-4 py-3 font-medium text-gray-500">Montant TTC</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <Link href={`/invoices/${inv.id}`} className="font-medium text-blue-600 hover:underline">
                    {inv.invoice_number}
                  </Link>
                </td>
                <td className="px-4 py-3 text-gray-700">{inv.clients?.name}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(inv.issue_date)}</td>
                <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                  {inv.due_date ? formatDate(inv.due_date) : '—'}
                </td>
                <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatCurrency(inv.total_ttc)}</td>
                <td className="px-4 py-3">
                  <ActionsMenu inv={inv} onDelete={onDelete} onDuplicate={onDuplicate} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
