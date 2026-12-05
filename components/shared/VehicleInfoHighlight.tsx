type VehicleInfo = {
  marque?: string | null
  modele?: string | null
  type_vehicule?: string | null
  annee?: number | null
  nb_places?: number | null
  carburant?: string | null
  boite?: string | null
  couleur?: string | null
  equipements?: string[] | null
}

interface Props {
  vehicle: VehicleInfo
  availableSeats?: number | null
  context: 'covoiturage' | 'location'
}

const LABELS: Record<string, string> = {
  essence: 'Essence',
  diesel: 'Diesel',
  hybride: 'Hybride',
  manuelle: 'Boîte manuelle',
  automatique: 'Boîte automatique',
}

function displayValue(value: string) {
  return LABELS[value.toLowerCase()] ?? value
}

export default function VehicleInfoHighlight({ vehicle, availableSeats, context }: Props) {
  const name = [vehicle.marque, vehicle.modele].filter(Boolean).join(' ')
  const facts = [
    vehicle.type_vehicule ? { label: 'Catégorie', value: vehicle.type_vehicule } : null,
    vehicle.nb_places != null ? { label: 'Capacité', value: `${vehicle.nb_places} place${vehicle.nb_places > 1 ? 's' : ''}` } : null,
    vehicle.annee ? { label: 'Année', value: String(vehicle.annee) } : null,
    vehicle.carburant ? { label: 'Carburant', value: displayValue(vehicle.carburant) } : null,
    vehicle.boite ? { label: 'Transmission', value: displayValue(vehicle.boite) } : null,
    vehicle.couleur ? { label: 'Couleur', value: vehicle.couleur } : null,
  ].filter((fact): fact is { label: string; value: string } => fact !== null)

  if (!name && facts.length === 0 && !vehicle.equipements?.length) return null

  return (
    <section className="vehicle-highlight" aria-labelledby={`${context}-vehicle-heading`}>
      <div className="vehicle-highlight__heading">
        <div>
          <p className="vehicle-highlight__eyebrow">{context === 'covoiturage' ? 'Votre trajet' : 'Fiche véhicule'}</p>
          <h2 id={`${context}-vehicle-heading`}>{name || 'Véhicule'}</h2>
        </div>
        {context === 'covoiturage' && availableSeats != null && (
          <div className="vehicle-highlight__availability">
            <strong>{availableSeats}</strong>
            <span>place{availableSeats > 1 ? 's' : ''} disponible{availableSeats > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {facts.length > 0 ? (
        <dl className="vehicle-highlight__facts">
          {facts.map(fact => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {vehicle.equipements && vehicle.equipements.length > 0 ? (
        <div className="vehicle-highlight__equipment">
          <span>Équipements</span>
          <ul aria-label="Équipements du véhicule">
            {vehicle.equipements.map(equipement => <li key={equipement}>{equipement}</li>)}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
