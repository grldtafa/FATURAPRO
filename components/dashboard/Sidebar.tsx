'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FileText, Users, ClipboardList, Building2, Settings, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { getProfile } from '@/lib/storage'
import { createClient } from '@/lib/supabase/client'
import type { UserProfile } from '@/types/user'

const navItems = [
  { href: '/settings/profile', label: 'Entreprise', icon: Building2 },
  { href: '/clients', label: 'Clients', icon: Users },
  { href: '/quotes', label: 'Devis', icon: ClipboardList },
  { href: '/invoices', label: 'Factures', icon: FileText },
  { href: '/settings/invoice', label: 'Réglages', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)

  useEffect(() => {
    setProfile(getProfile())
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  function isActive(href: string) {
    if (href === '/settings/profile' || href === '/settings/invoice') return pathname === href
    return pathname.startsWith(href)
  }

  return (
    <>
      {/* ── Sidebar desktop ── */}
      <aside className="hidden md:flex w-56 bg-white border-r border-gray-200 flex-col shrink-0 h-screen sticky top-0">
        {/* Logo */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600 shrink-0" />
            <span className="text-lg font-bold text-gray-900">FaturaPro</span>
          </div>
          {profile?.company_name && (
            <p className="text-xs text-gray-500 mt-1 truncate">{profile.company_name}</p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive(href)
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Déconnexion */}
        <div className="px-3 pb-4 border-t border-gray-100 pt-3">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 w-full transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ── Bottom tab bar mobile ── */}
      <div className="md:hidden">
        {/* Spacer pour que le contenu ne soit pas caché sous la tab bar */}
        <div className="h-16" />

        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 flex items-center justify-around h-16 px-2 safe-area-pb">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 rounded-lg transition-colors',
                isActive(href) ? 'text-blue-600' : 'text-gray-400'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium leading-none">{label}</span>
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="flex flex-col items-center justify-center gap-0.5 flex-1 py-2 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span className="text-[10px] font-medium leading-none">Quitter</span>
          </button>
        </nav>
      </div>
    </>
  )
}
