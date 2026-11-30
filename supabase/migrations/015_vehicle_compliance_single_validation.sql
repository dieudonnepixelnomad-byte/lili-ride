-- La carte grise est validée une seule fois, sur le véhicule du profil.
-- Les annonces de location ne portent plus leur propre cycle de vérification.

-- Aligne les annonces déjà liées à un véhicule de profil sur son statut canonique.
update public.vehicules as annonce
set
  statut_carte_grise = profil.statut_verification,
  motif_rejet_cg = profil.motif_rejet,
  verifie_par = profil.verifie_par,
  verifie_le = profil.verifie_le
from public.vehicules_transporteur as profil
where annonce.vehicule_transporteur_id = profil.id
  and annonce.statut_carte_grise is distinct from profil.statut_verification;

-- Empêche une modification de contourner la conformité du véhicule.
-- Seuls les champs qui identifient le véhicule ou son justificatif relancent
-- le contrôle. Les données de présentation et d'exploitation restent libres.
create or replace function public.enforce_transport_vehicle_verification()
returns trigger
language plpgsql
as $$
declare
  compliance_changed boolean;
begin
  if tg_op <> 'UPDATE' or public.is_admin() then
    return new;
  end if;

  compliance_changed :=
    new.carte_grise_url is distinct from old.carte_grise_url
    or new.plaque is distinct from old.plaque
    or new.marque is distinct from old.marque
    or new.modele is distinct from old.modele
    or new.annee is distinct from old.annee;

  -- Un transporteur peut soumettre ou resoumettre son dossier, mais ne peut
  -- jamais s'auto-attribuer une décision d'administration.
  if new.statut_verification is distinct from old.statut_verification
    and new.statut_verification <> 'en_attente' then
    raise exception 'Le statut de vérification est réservé à l''administration';
  end if;

  if compliance_changed then
    new.statut_verification := 'en_attente';
    new.motif_rejet := null;
    new.verifie_par := null;
    new.verifie_le := null;
  elsif new.statut_verification is distinct from old.statut_verification then
    -- Une resoumission efface la décision précédente, sans jamais permettre
    -- au propriétaire de choisir lui-même un statut final.
    new.motif_rejet := null;
    new.verifie_par := null;
    new.verifie_le := null;
  elsif old.statut_verification = 'vérifié' then
    -- Une modification non réglementaire conserve l'approbation existante.
    new.statut_verification := old.statut_verification;
    new.motif_rejet := old.motif_rejet;
    new.verifie_par := old.verifie_par;
    new.verifie_le := old.verifie_le;
  else
    -- Les données d'audit restent exclusivement gérées par l'administration.
    new.motif_rejet := old.motif_rejet;
    new.verifie_par := old.verifie_par;
    new.verifie_le := old.verifie_le;
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_transport_vehicle_verification on public.vehicules_transporteur;
create trigger enforce_transport_vehicle_verification
before update on public.vehicules_transporteur
for each row execute function public.enforce_transport_vehicle_verification();
