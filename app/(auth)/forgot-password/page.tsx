'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

const schema = z.object({
  email: z.string().email('Email invalide'),
})
type FormType = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormType>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormType) {
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${location.origin}/auth/callback?next=/reset-password`,
    })
    if (error) { setError(error.message); return }
    setDone(true)
  }

  if (done) {
    return (
      <div className="w-full max-w-sm text-center">
        <div className="flex items-center justify-center gap-2 mb-8">
          <FileText className="h-7 w-7 text-blue-600" />
          <span className="text-2xl font-bold text-gray-900">FaturaPro</span>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <div className="text-4xl mb-4">📧</div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">Email envoyé</h2>
          <p className="text-sm text-gray-600">Si cette adresse est associée à un compte, vous recevrez un lien pour réinitialiser votre mot de passe.</p>
        </div>
        <p className="text-center text-sm text-gray-500 mt-4">
          <Link href="/login" className="text-blue-600 font-medium hover:underline">Retour à la connexion</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center justify-center gap-2 mb-8">
        <FileText className="h-7 w-7 text-blue-600" />
        <span className="text-2xl font-bold text-gray-900">FaturaPro</span>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Mot de passe oublié</h1>
        <p className="text-sm text-gray-500 mb-6">Entrez votre adresse email pour recevoir un lien de réinitialisation.</p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Adresse email</Label>
            <Input {...register('email')} type="email" className="mt-1" placeholder="contact@ktgr.fr" autoComplete="email" />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Envoi…' : 'Envoyer le lien'}
          </Button>
        </form>
      </div>

      <p className="text-center text-sm text-gray-500 mt-4">
        <Link href="/login" className="text-blue-600 font-medium hover:underline">Retour à la connexion</Link>
      </p>
    </div>
  )
}
