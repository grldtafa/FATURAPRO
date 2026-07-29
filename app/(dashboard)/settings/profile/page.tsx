'use client'

import ProfileForm from '@/components/settings/ProfileForm'

export default function ProfileSettingsPage() {
  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mon entreprise</h1>
        <p className="text-sm text-gray-500 mt-1">
          Ces informations apparaissent sur toutes vos factures
        </p>
      </div>
      <ProfileForm />
    </div>
  )
}
