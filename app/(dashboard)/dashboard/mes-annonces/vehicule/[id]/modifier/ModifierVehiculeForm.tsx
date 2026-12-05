'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AddressAutocomplete from '@/components/shared/AddressAutocomplete'
import type { AddressSelection } from '@/components/shared/AddressAutocomplete'
import StatusBadge from '@/components/shared/StatusBadge'
import type { Vehicule, VehiculeTransporteur } from '@/types'

interface Props {
  vehicule: Vehicule
  transportVehicle: VehiculeTransporteur | null
  vehiclePhotos: string[]
}

interface AddressState {
  label: string
  lat?: number
  lng?: number
}

export default function ModifierVehiculeForm({ vehicule, transportVehicle, vehiclePhotos }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lieu, setLieu] = useState<AddressState>({
    label: vehicule.lieu_label,
    lat: vehicule.lieu_lat,
    lng: vehicule.lieu_lng,
  })
  const [prixJour, setPrixJour] = useState(String(vehicule.prix_jour))
  const [description, setDescription] = useState(vehicule.description ?? '')
  const [disponible, setDisponible] = useState(vehicule.disponible)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch(`/api/vehicules/${vehicule.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lieu_label: lieu.label.trim(),
          lieu_lat: lieu.lat ?? null,
          lieu_lng: lieu.lng ?? null,
          prix_jour: parseFloat(prixJour),
          description: description || null,
          disponible,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Erreur lors de la mise à jour.')
        return
      }
      router.push('/dashboard/mes-annonces')
      router.refresh()
    } catch {
      setError('Erreur réseau. Réessayez.')
    } finally {
      setLoading(false)
    }
  }

  const vehicleName = transportVehicle?.marque && transportVehicle.modele
    ? `${transportVehicle.marque} ${transportVehicle.modele}`
    : `${vehicule.marque} ${vehicule.modele}`

  return (
    <>
      <div className="page-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" onClick={() => router.back()} className="btn btn-ghost btn-sm" style={{ padding: '0 12px' }}>← Retour</button>
          <div>
            <h1 className="page-title">Modifier — Location</h1>
            <p className="page-sub">{vehicleName}</p>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="card card-pad" aria-labelledby="vehicle-summary-title">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', marginBottom: 14 }}>
            <div>
              <div className="kicker">Véhicule vérifié</div>
              <h2 id="vehicle-summary-title" style={{ fontSize: 18, marginTop: 4 }}>{vehicleName}</h2>
            </div>
            {transportVehicle ? <StatusBadge statut={transportVehicle.statut_verification} /> : null}
          </div>

          {transportVehicle ? (
            <>
              <p style={{ color: 'var(--ink-2)', fontSize: 14, lineHeight: 1.55, marginBottom: 14 }}>
                Les caractéristiques et les photos décrivent le véhicule réel. Elles sont gérées dans votre profil, avec les autres informations du véhicule vérifié.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: vehiclePhotos.length > 0 ? 14 : 0 }}>
                {[transportVehicle.annee, transportVehicle.couleur, transportVehicle.nb_places ? `${transportVehicle.nb_places} places` : null, transportVehicle.carburant, transportVehicle.boite]
                  .filter(Boolean)
                  .map((detail, index) => <span className="badge" key={`${detail}-${index}`}>{detail}</span>)}
              </div>
              {vehiclePhotos.length > 0 ? (
                <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 2 }}>
                  {vehiclePhotos.map((url, index) => (
                    // Vehicle photo URLs are supplied by Supabase Storage and are not known at build time.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={url} src={url} alt={`Photo ${index + 1} de ${vehicleName}`} style={{ width: 104, height: 78, flex: '0 0 auto', objectFit: 'cover', borderRadius: 8, border: '1px solid var(--line)' }} />
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <p className="notice warn">Le véhicule de profil lié à cette annonce est introuvable. Contactez le support avant de modifier cette annonce.</p>
          )}

          <Link href="/dashboard/profil" className="btn btn-outline btn-sm" style={{ marginTop: 16 }}>
            Gérer ce véhicule dans mon profil
          </Link>
        </section>

        <form onSubmit={handleSubmit}>
          <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <div className="kicker" style={{ marginBottom: 4 }}>Annonce de location</div>
              <h2 style={{ fontSize: 18 }}>Conditions de location</h2>
            </div>
            <div className="field">
              <label className="field-label">Lieu de disponibilité</label>
              <AddressAutocomplete value={lieu.label} onChange={label => setLieu({ label })} onSelect={(selection: AddressSelection) => setLieu(selection)} placeholder="Ex: Douala, Bonapriso" inputClassName="input" required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="field">
                <label className="field-label">Prix par jour (FCFA)</label>
                <input className="input" type="number" value={prixJour} onChange={e => setPrixJour(e.target.value)} required min="1" />
              </div>
              <div className="field">
                <label className="field-label">Disponibilité</label>
                <select className="select" value={disponible ? 'oui' : 'non'} onChange={e => setDisponible(e.target.value === 'oui')}>
                  <option value="oui">Disponible</option>
                  <option value="non">Non disponible</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label className="field-label">Description <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(optionnel)</span></label>
              <textarea className="textarea" value={description} onChange={e => setDescription(e.target.value)} placeholder="Informations utiles pour les locataires…" />
            </div>
            {error ? <div className="notice warn">{error}</div> : null}
            <div style={{ display: 'flex', gap: 12, paddingTop: 8 }}>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? 'Enregistrement…' : 'Enregistrer les modifications'}
              </button>
              <button type="button" onClick={() => router.back()} className="btn btn-outline btn-lg">Annuler</button>
            </div>
          </div>
        </form>
      </div>
    </>
  )
}
