'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { getProfile, saveProfile } from '@/lib/storage'

const schema = z.object({
  invoice_prefix: z.string().min(1).max(10),
  payment_conditions: z.string().optional().default(''),
  footer_text: z.string().optional().default(''),
})

type FormType = z.infer<typeof schema>

export default function InvoiceSettingsPage() {
  const [success, setSuccess] = useState(false)
  const [ready, setReady] = useState(false)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormType>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    const p = getProfile()

    const defaultConditions = `Passé ce délai, sans obligation d'envoi d'une relance, conformément à l'article L441-10 II du Code de Commerce il sera appliqué une pénalité calculée à un taux annuel de 10 %. Une indemnité forfaitaire pour frais de recouvrement de 40 € sera aussi exigible. Escompte pour paiement anticipé : néant.`

    const autoFooter = (() => {
      const parts: string[] = []
      if (p.company_name) parts.push(`${p.company_name} — ${p.legal_form ?? ''}`)
      if (p.siret) parts.push(`N° Siren : ${p.siret.slice(0, 9)}`)
      if (p.city && p.siret) parts.push(`R.C.S. ${p.city.toUpperCase()} ${p.siret.slice(0, 9)}`)
      return parts.join(' — ')
    })()

    reset({
      invoice_prefix: p.invoice_prefix ?? 'FAC',
      payment_conditions: p.payment_conditions ?? defaultConditions,
      footer_text: p.footer_text ?? autoFooter,
    })
    setReady(true)
  }, [reset])

  function onSubmit(data: FormType) {
    saveProfile({
      invoice_prefix: data.invoice_prefix,
      payment_conditions: data.payment_conditions || null,
      footer_text: data.footer_text || null,
    })
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  if (!ready) return null

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Paramètres facture</h1>
        <p className="text-sm text-gray-500 mt-1">
          Numérotation, conditions de paiement et pied de page
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {success && (
          <Alert className="border-green-200 bg-green-50 text-green-800">
            <AlertDescription>Paramètres mis à jour avec succès</AlertDescription>
          </Alert>
        )}

        {/* Numérotation */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Numérotation</h2>
          <div>
            <Label>Préfixe des factures</Label>
            <Input {...register('invoice_prefix')} className="mt-1 max-w-xs" placeholder="FAC" />
            <p className="text-xs text-gray-400 mt-1">Exemple : FAC-2025-0001</p>
            {errors.invoice_prefix && <p className="text-xs text-red-500 mt-1">{errors.invoice_prefix.message}</p>}
          </div>
        </div>

        {/* Conditions de paiement */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Conditions de paiement</h2>
          <p className="text-xs text-gray-500">Apparaît dans le bloc de paiement de chaque facture.</p>
          <Textarea {...register('payment_conditions')} rows={5} className="text-sm" placeholder="Passé ce délai, sans obligation d'envoi d'une relance…" />
        </div>

        {/* Pied de page */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Pied de page</h2>
          <p className="text-xs text-gray-500">
            Texte affiché en bas de chaque facture. Si vide, le pied de page est généré automatiquement
            depuis vos informations entreprise (nom, forme juridique, SIRET, RCS).
          </p>
          <Textarea
            {...register('footer_text')}
            rows={3}
            className="text-sm font-mono"
            placeholder="KTGR — EURL — N° Siren : 883506794 — R.C.S. GARDANNE 883506794"
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Enregistrement…' : 'Sauvegarder'}
          </Button>
        </div>
      </form>
    </div>
  )
}
