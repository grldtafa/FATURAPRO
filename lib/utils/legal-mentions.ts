import type { UserProfile } from '@/types/user'

export function generateFooterText(profile: UserProfile): string {
  const parts: string[] = []

  if (profile.legal_form === 'auto-entrepreneur') {
    if (!profile.tva_number) {
      parts.push(
        `TVA non applicable, art. 293 B du CGI. Dispensé d'immatriculation au registre du commerce et des sociétés (RCS) et au répertoire des métiers (RM).`
      )
    } else {
      parts.push(`Numéro de TVA intracommunautaire : ${profile.tva_number}.`)
    }
    if (profile.siret) parts.push(`SIRET : ${profile.siret}.`)
  } else {
    if (profile.siret) parts.push(`SIRET : ${profile.siret}.`)
    if (profile.tva_number) parts.push(`TVA intracommunautaire : ${profile.tva_number}.`)
  }

  parts.push(
    `En cas de retard de paiement, des pénalités de retard au taux de 3 fois le taux d'intérêt légal seront appliquées, ainsi qu'une indemnité forfaitaire de recouvrement de 40 €.`
  )

  return parts.join(' ')
}
