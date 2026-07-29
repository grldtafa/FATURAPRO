'use client'

import { useFieldArray, useFormContext } from 'react-hook-form'
import { Trash2, Plus, Heading2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils/formatters'
import { computeLineHT } from '@/lib/utils/tva'
import { TVA_RATES } from '@/lib/utils/tva'
import type { InvoiceSchemaType } from '@/lib/validations/invoice.schema'
import type { Product } from '@/types/product'

interface LineItemsEditorProps {
  products: Product[]
  hideTVA?: boolean
}

export const TITLE_MARKER = '__title__'

export default function LineItemsEditor({ products, hideTVA = false }: LineItemsEditorProps) {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<InvoiceSchemaType>()

  const { fields, append, remove } = useFieldArray({ control, name: 'lines' })
  const lines = watch('lines')

  function addLine() {
    append({ title: '', description: '', quantity: 1, unit: 'unité', unit_price: 0, tva_rate: hideTVA ? 0 : 20 })
  }

  function fillFromProduct(index: number, productId: string) {
    const product = products.find((p) => p.id === productId)
    if (!product) return
    setValue(`lines.${index}.description`, product.name)
    setValue(`lines.${index}.unit_price`, product.unit_price)
    setValue(`lines.${index}.unit`, product.unit)
    setValue(`lines.${index}.tva_rate`, hideTVA ? 0 : product.tva_rate)
    setValue(`lines.${index}.product_id`, product.id)
  }

  return (
    <div className="space-y-2">
      {fields.map((field, index) => {
        const qty = Number(lines?.[index]?.quantity ?? 0)
        const pu = Number(lines?.[index]?.unit_price ?? 0)
        const totalHT = computeLineHT(qty, pu)

        return (
          <div key={field.id} className="border border-gray-200 rounded-lg p-3 space-y-2 bg-gray-50">
            {/* Titre optionnel */}
            <input
              placeholder="Titre (optionnel) — ex: Démolition, Électricité…"
              {...register(`lines.${index}.title`)}
              className="w-full bg-transparent border-none outline-none text-sm font-bold text-gray-700 placeholder:text-gray-300 placeholder:font-normal"
            />
            <div className="flex gap-2 items-start">
              <div className="flex-1">
                <textarea
                  placeholder="Description de la prestation ou du service…"
                  {...register(`lines.${index}.description`)}
                  list={`products-${index}`}
                  rows={2}
                  onChange={(e) => {
                    const matched = products.find((p) => p.name === e.target.value)
                    if (matched) fillFromProduct(index, matched.id)
                    else setValue(`lines.${index}.description`, e.target.value)
                    e.target.style.height = 'auto'
                    e.target.style.height = e.target.scrollHeight + 'px'
                  }}
                  className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none overflow-hidden"
                  style={{ minHeight: 40 }}
                />
                <datalist id={`products-${index}`}>
                  {products.map((p) => <option key={p.id} value={p.name} />)}
                </datalist>
                {errors.lines?.[index]?.description && (
                  <p className="text-xs text-red-500 mt-0.5">{errors.lines[index]?.description?.message}</p>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 text-gray-400 hover:text-red-500 shrink-0"
                onClick={() => remove(index)}
                disabled={fields.length === 1}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 items-end">
              <div className="min-w-0">
                <label className="text-xs text-gray-500 mb-0.5 block">Qté</label>
                <Input type="number" step="0.001" min="0" {...register(`lines.${index}.quantity`)} className="text-right bg-white h-8 text-sm w-full sm:w-20" />
              </div>
              <div className="min-w-0">
                <label className="text-xs text-gray-500 mb-0.5 block">Unité</label>
                <Input placeholder="unité" {...register(`lines.${index}.unit`)} className="bg-white h-8 text-sm w-full sm:w-24" />
              </div>
              <div className="col-span-2 sm:col-auto sm:flex-1 min-w-0">
                <label className="text-xs text-gray-500 mb-0.5 block">Prix unitaire HT</label>
                <Input type="number" step="0.01" min="0" {...register(`lines.${index}.unit_price`)} className="text-right bg-white h-8 text-sm w-full" />
              </div>
              {!hideTVA && (
                <div className="min-w-0 sm:w-24">
                  <label className="text-xs text-gray-500 mb-0.5 block">TVA</label>
                  <Select
                    value={String(lines?.[index]?.tva_rate ?? 20)}
                    onValueChange={(v) => setValue(`lines.${index}.tva_rate`, Number(v) as 0 | 5.5 | 10 | 20)}
                  >
                    <SelectTrigger className="h-8 text-sm bg-white w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TVA_RATES.map((r) => <SelectItem key={r.value} value={String(r.value)}>{r.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="col-span-2 sm:col-auto text-right sm:min-w-[80px]">
                <label className="text-xs text-gray-500 mb-0.5 block">Total HT</label>
                <div className="h-8 flex items-center justify-end text-sm font-semibold text-gray-800 pr-1">
                  {formatCurrency(totalHT)}
                </div>
              </div>
            </div>
          </div>

        )
      })}

      <div className="flex gap-2 pt-1">
        <Button type="button" variant="outline" size="sm" onClick={addLine}>
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          Ajouter une ligne
        </Button>
      </div>

      {errors.lines && !Array.isArray(errors.lines) && (
        <p className="text-xs text-red-500">{(errors.lines as { message?: string }).message}</p>
      )}
    </div>
  )
}
