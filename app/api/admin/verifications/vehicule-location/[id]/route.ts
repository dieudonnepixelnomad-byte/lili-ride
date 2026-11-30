import { NextResponse } from 'next/server'

// Conservé uniquement pour informer les anciens liens d'administration.
// La carte grise est désormais contrôlée sur le véhicule de profil.
export async function PATCH() {
  return NextResponse.json(
    { error: 'Ce flux est retiré : vérifiez le véhicule de profil associé.' },
    { status: 410 },
  )
}
