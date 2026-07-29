'use client'

import { useEffect, useState } from 'react'
import { Plus, Search, Building2, User, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { clientSchema, type ClientSchemaType } from '@/lib/validations/invoice.schema'
import {
  getClients,
  createClient as storageCreateClient,
  updateClient as storageUpdateClient,
  deleteClient as storageDeleteClient,
} from '@/lib/storage'
import type { Client } from '@/types/client'

function ClientForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
  submitLabel,
}: {
  defaultValues?: Partial<ClientSchemaType>
  onSubmit: (data: ClientSchemaType) => Promise<void>
  onCancel: () => void
  isSubmitting: boolean
  submitLabel: string
}) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<ClientSchemaType>({
    resolver: zodResolver(clientSchema),
    defaultValues: { type: 'company', country: 'France', ...defaultValues },
  })

  const isCompany = watch('type') === 'company'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
      <div className="grid grid-cols-2 gap-3">

        <div className="col-span-2">
          <Label>Type</Label>
          <Select value={watch('type')} onValueChange={(v) => setValue('type', v as 'company' | 'individual')}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="company">Entreprise</SelectItem>
              <SelectItem value="individual">Particulier</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="col-span-2">
          <Label>{isCompany ? 'Nom de la société *' : 'Nom / Prénom *'}</Label>
          <Input {...register('name')} className="mt-1" placeholder={isCompany ? 'ACME Corp' : 'Jean Dupont'} />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
        </div>

        <div className="col-span-2">
          <Label>Adresse</Label>
          <Input {...register('address')} className="mt-1" placeholder="72 Avenue de Nice" />
        </div>
        <div>
          <Label>Code postal</Label>
          <Input {...register('zip_code')} className="mt-1" placeholder="13120" />
        </div>
        <div>
          <Label>Ville</Label>
          <Input {...register('city')} className="mt-1" placeholder="Gardanne" />
        </div>

        {isCompany && (
          <div className="col-span-2">
            <Label>N° SIREN</Label>
            <Input {...register('siret')} className="mt-1" placeholder="9 chiffres" maxLength={9} />
            {errors.siret && <p className="text-xs text-red-500 mt-1">{errors.siret.message}</p>}
          </div>
        )}

      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Annuler</Button>
        <Button type="submit" disabled={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  )
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editClient, setEditClient] = useState<Client | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setClients(getClients().sort((a, b) => a.name.localeCompare(b.name)))
    setLoading(false)
  }, [])

  async function handleCreate(data: ClientSchemaType) {
    setSaving(true)
    const newClient = storageCreateClient({
      type: data.type,
      name: data.name,
      email: data.email ?? null,
      phone: data.phone ?? null,
      address: data.address ?? null,
      city: data.city ?? null,
      zip_code: data.zip_code ?? null,
      country: data.country ?? 'France',
      siret: data.siret ?? null,
      tva_number: data.tva_number ?? null,
      notes: null,
    })
    setClients((prev) => [...prev, newClient].sort((a, b) => a.name.localeCompare(b.name)))
    setCreateOpen(false)
    setSaving(false)
  }

  async function handleEdit(data: ClientSchemaType) {
    if (!editClient) return
    setSaving(true)
    const updated = storageUpdateClient(editClient.id, {
      type: data.type,
      name: data.name,
      email: data.email ?? null,
      phone: data.phone ?? null,
      address: data.address ?? null,
      city: data.city ?? null,
      zip_code: data.zip_code ?? null,
      country: data.country ?? 'France',
      siret: data.siret ?? null,
      tva_number: data.tva_number ?? null,
    })
    if (updated) {
      setClients((prev) =>
        prev.map((c) => (c.id === editClient.id ? updated : c))
            .sort((a, b) => a.name.localeCompare(b.name))
      )
    }
    setEditClient(null)
    setSaving(false)
  }

  function handleDelete(id: string) {
    if (!confirm('Supprimer ce client ? Cette action est irréversible.')) return
    storageDeleteClient(id)
    setClients((prev) => prev.filter((c) => c.id !== id))
  }

  const filtered = clients.filter(
    (c) => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
          <p className="text-sm text-gray-500 mt-1">{clients.length} client{clients.length !== 1 ? 's' : ''}</p>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Nouveau client</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Nouveau client</DialogTitle></DialogHeader>
            <ClientForm
              onSubmit={handleCreate}
              onCancel={() => setCreateOpen(false)}
              isSubmitting={saving}
              submitLabel="Créer le client"
            />
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={!!editClient} onOpenChange={(o) => { if (!o) setEditClient(null) }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Modifier le client</DialogTitle></DialogHeader>
          {editClient && (
            <ClientForm
              key={editClient.id}
              defaultValues={{
                type: editClient.type as 'company' | 'individual',
                name: editClient.name,
                email: editClient.email ?? '',
                phone: editClient.phone ?? '',
                address: editClient.address ?? '',
                zip_code: editClient.zip_code ?? '',
                city: editClient.city ?? '',
                country: editClient.country ?? 'France',
                siret: editClient.siret ?? '',
                tva_number: editClient.tva_number ?? '',
              }}
              onSubmit={handleEdit}
              onCancel={() => setEditClient(null)}
              isSubmitting={saving}
              submitLabel="Enregistrer"
            />
          )}
        </DialogContent>
      </Dialog>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input placeholder="Rechercher…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Chargement…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">Aucun client trouvé</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-50">
            {filtered.map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
                <div className="bg-blue-50 rounded-lg p-2 shrink-0">
                  {c.type === 'company'
                    ? <Building2 className="h-4 w-4 text-blue-600" />
                    : <User className="h-4 w-4 text-blue-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{c.name}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {c.email ? c.email : '—'}
                    {c.city ? ` · ${c.city}` : ''}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-600 hover:bg-blue-50" onClick={() => setEditClient(c)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50" onClick={() => handleDelete(c.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
