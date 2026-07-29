'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { profileSchema, type ProfileSchemaType } from '@/lib/validations/invoice.schema'
import { Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getProfile, saveProfile } from '@/lib/storage'

const LEGAL_FORMS = ['auto-entrepreneur', 'SARL', 'SAS', 'SA', 'EURL', 'SNC', 'autre']

export default function ProfileForm() {
  const [success, setSuccess] = useState(false)
  const [ready, setReady] = useState(false)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string
      setLogoPreview(dataUrl)
      saveProfile({ ...getProfile(), logo_url: dataUrl })
    }
    reader.readAsDataURL(file)
  }

  function removeLogo() {
    setLogoPreview(null)
    saveProfile({ ...getProfile(), logo_url: null })
  }

  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } =
    useForm<ProfileSchemaType>({ resolver: zodResolver(profileSchema) })

  useEffect(() => {
    const p = getProfile()
    if (p.logo_url) setLogoPreview(p.logo_url)
    reset({
      company_name: p.company_name ?? '',
      legal_form: (p.legal_form as ProfileSchemaType['legal_form']) ?? 'SARL',
      siret: p.siret ?? '',
      tva_number: p.tva_number ?? '',
      address: p.address ?? '',
      city: p.city ?? '',
      zip_code: p.zip_code ?? '',
      country: p.country ?? 'France',
      email: p.email ?? '',
      phone: p.phone ?? '',
      iban: p.iban ?? '',
      bic: p.bic ?? '',
    })
    setReady(true)
  }, [reset])

  function onSubmit(data: ProfileSchemaType) {
    saveProfile({
      company_name: data.company_name,
      legal_form: data.legal_form,
      siret: data.siret || null,
      tva_number: data.tva_number || null,
      address: data.address || null,
      city: data.city || null,
      zip_code: data.zip_code || null,
      country: data.country,
      email: data.email || null,
      phone: data.phone || null,
      iban: data.iban || null,
      bic: data.bic || null,
    })
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  if (!ready) return null

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 flex-1">
      {success && (
        <Alert className="border-green-200 bg-green-50 text-green-800 py-2">
          <AlertDescription>Profil mis à jour avec succès</AlertDescription>
        </Alert>
      )}

      {/* Grille principale responsive */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 flex-1">

        {/* Colonne 1 : Logo + Identité */}
        <div className="flex flex-col gap-4">
          {/* Logo */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Logo</p>
            <div className="flex flex-col items-start gap-3">
              {logoPreview ? (
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logoPreview} alt="Logo" className="h-16 w-auto object-contain border border-gray-200 rounded-lg p-1" />
                  <button type="button" onClick={removeLogo}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-600">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div className="h-16 w-28 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-400 text-xs">
                  Aucun logo
                </div>
              )}
              <Label htmlFor="logo-upload" className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors">
                <Upload className="h-4 w-4" /> Choisir un fichier
              </Label>
              <input id="logo-upload" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="hidden" onChange={handleLogoChange} />
              <p className="text-xs text-gray-400">PNG, JPG ou SVG</p>
            </div>
          </div>

          {/* Identité */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 flex-1">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Identité</p>
            <div className="flex flex-col gap-3">
              <div>
                <Label>Nom de la société *</Label>
                <Input {...register('company_name')} className="mt-1" placeholder="KTGR" />
                {errors.company_name && <p className="text-xs text-red-500 mt-1">{errors.company_name.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Forme juridique *</Label>
                  <Select value={watch('legal_form')} onValueChange={(v) => setValue('legal_form', v as ProfileSchemaType['legal_form'])}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>{LEGAL_FORMS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>SIRET</Label>
                  <Input {...register('siret')} className="mt-1" placeholder="14 chiffres" />
                  {errors.siret && <p className="text-xs text-red-500 mt-1">{errors.siret.message}</p>}
                </div>
              </div>
              <div>
                <Label>N° TVA intracommunautaire</Label>
                <Input {...register('tva_number')} className="mt-1" placeholder="FR20883506784" />
              </div>
            </div>
          </div>
        </div>

        {/* Colonne 2 : Adresse */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Adresse</p>
          <div className="flex flex-col gap-3">
            <div>
              <Label>Rue</Label>
              <Input {...register('address')} className="mt-1" placeholder="72 Avenue de Nice" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Code postal</Label>
                <Input {...register('zip_code')} className="mt-1" placeholder="13120" />
              </div>
              <div>
                <Label>Ville</Label>
                <Input {...register('city')} className="mt-1" placeholder="Gardanne" />
              </div>
            </div>
            <div>
              <Label>Pays</Label>
              <Input {...register('country')} className="mt-1" placeholder="France" />
            </div>
          </div>
        </div>

        {/* Colonne 3 : Contact + RIB */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Contact</p>
            <div className="flex flex-col gap-3">
              <div>
                <Label>Email</Label>
                <Input {...register('email')} className="mt-1" placeholder="contact@ktgr.fr" />
              </div>
              <div>
                <Label>Téléphone</Label>
                <Input {...register('phone')} className="mt-1" placeholder="+33 6 12 34 56 78" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5 flex-1">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">RIB</p>
            <p className="text-xs text-gray-500 mb-3">Apparaît sur toutes vos factures pour le paiement par virement</p>
            <div className="flex flex-col gap-3">
              <div>
                <Label>IBAN</Label>
                <Input {...register('iban')} className="mt-1 font-mono" placeholder="FR76 1234 5678 9012 3456 7890 123" />
              </div>
              <div>
                <Label>BIC</Label>
                <Input {...register('bic')} className="mt-1 font-mono" placeholder="CEPAFRPP131" />
              </div>
            </div>
          </div>
        </div>

      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Enregistrement…' : 'Sauvegarder'}
        </Button>
      </div>
    </form>
  )
}
