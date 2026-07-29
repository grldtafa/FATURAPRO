'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import InvoiceForm from '@/components/invoice/InvoiceForm'
import { getProfile, getClients, getProducts } from '@/lib/storage'
import type { UserProfile } from '@/types/user'
import type { Client } from '@/types/client'
import type { Product } from '@/types/product'

export default function NewInvoicePage() {
  const searchParams = useSearchParams()
  const isQuote = searchParams.get('type') === 'quote'
  const mode = isQuote ? 'quote' : 'invoice'

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    setProfile(getProfile())
    setClients(getClients().sort((a, b) => a.name.localeCompare(b.name)))
    setProducts(getProducts().sort((a, b) => a.name.localeCompare(b.name)))
  }, [])

  if (!profile) return null

  return (
    <div className="space-y-6 max-w-full">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isQuote ? 'Nouveau devis' : 'Nouvelle facture'}
        </h1>
        <p className="text-sm text-gray-500 mt-1">Remplissez les informations ci-dessous</p>
      </div>

      <InvoiceForm
        profile={profile}
        clients={clients}
        products={products}
        mode={mode}
      />
    </div>
  )
}
