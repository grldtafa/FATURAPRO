'use client'

import { useEffect, useState } from 'react'
import { Plus, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { productSchema, type ProductSchemaType } from '@/lib/validations/invoice.schema'
import { formatCurrency } from '@/lib/utils/formatters'
import { TVA_RATES } from '@/lib/utils/tva'
import { getProducts, createProduct as storageCreateProduct, deleteProduct as storageDeleteProduct } from '@/lib/storage'
import type { Product } from '@/types/product'

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductSchemaType>({
    resolver: zodResolver(productSchema),
    defaultValues: { unit: 'unité', tva_rate: 20, unit_price: 0 },
  })

  useEffect(() => {
    setProducts(getProducts().sort((a, b) => a.name.localeCompare(b.name)))
    setLoading(false)
  }, [])

  function onSubmit(data: ProductSchemaType) {
    const newProduct = storageCreateProduct({
      name: data.name,
      description: data.description ?? null,
      unit_price: Number(data.unit_price),
      unit: data.unit,
      tva_rate: data.tva_rate as 0 | 5.5 | 10 | 20,
    })
    setProducts((prev) => [...prev, newProduct].sort((a, b) => a.name.localeCompare(b.name)))
    reset()
    setOpen(false)
  }

  function handleDelete(id: string) {
    if (!confirm('Supprimer ce produit ?')) return
    storageDeleteProduct(id)
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produits & Services</h1>
          <p className="text-sm text-gray-500 mt-1">Votre catalogue de prestations réutilisables</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Nouveau produit</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Nouveau produit / service</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
              <div>
                <Label>Nom *</Label>
                <Input {...register('name')} className="mt-1" placeholder="Développement web" />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <Label>Description</Label>
                <Textarea {...register('description')} className="mt-1" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Prix unitaire HT *</Label>
                  <Input type="number" step="0.01" min="0" {...register('unit_price')} className="mt-1" />
                  {errors.unit_price && <p className="text-xs text-red-500 mt-1">{errors.unit_price.message}</p>}
                </div>
                <div>
                  <Label>Unité *</Label>
                  <Input {...register('unit')} className="mt-1" placeholder="heure / jour / unité" />
                </div>
              </div>
              <div>
                <Label>Taux TVA</Label>
                <Select
                  value={String(watch('tva_rate') ?? 20)}
                  onValueChange={(v) => setValue('tva_rate', Number(v) as 0 | 5.5 | 10 | 20)}
                >
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TVA_RATES.map((r) => (
                      <SelectItem key={r.value} value={String(r.value)}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                <Button type="submit" disabled={isSubmitting}>Créer</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Chargement…</div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Package className="h-8 w-8 mx-auto mb-2 text-gray-300" />
          <p>Aucun produit pour l&apos;instant</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Nom</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Description</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">PU HT</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Unité</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">TVA</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{p.description ?? '—'}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(p.unit_price)}</td>
                    <td className="px-4 py-3 text-gray-500">{p.unit}</td>
                    <td className="px-4 py-3 text-gray-500">{p.tva_rate}%</td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => handleDelete(p.id)}>
                        Supprimer
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
