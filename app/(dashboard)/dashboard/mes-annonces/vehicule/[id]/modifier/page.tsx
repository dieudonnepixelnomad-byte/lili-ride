import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ModifierVehiculeForm from './ModifierVehiculeForm'
import type { Vehicule, VehiculeTransporteur } from '@/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ModifierVehiculePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: vehicule } = await supabase
    .from('vehicules')
    .select('*, vehicules_transporteur(*)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!vehicule) notFound()

  const raw = vehicule as Vehicule & { vehicules_transporteur: VehiculeTransporteur | null }
  const transportVehicle = raw.vehicules_transporteur
  const vehiclePhotos = (transportVehicle?.photos_vehicule_urls?.length
    ? transportVehicle.photos_vehicule_urls
    : transportVehicle?.photo_vehicule_url ? [transportVehicle.photo_vehicule_url] : [])
    .map(path => supabase.storage.from('photos').getPublicUrl(path).data.publicUrl)

  return <ModifierVehiculeForm
    vehicule={raw}
    transportVehicle={transportVehicle}
    vehiclePhotos={vehiclePhotos}
  />
}
