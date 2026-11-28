-- Un véhicule du profil transporteur peut alimenter une annonce de location.
-- Conserver l'ancienne photo dans le tableau évite toute perte de données pour
-- les véhicules déjà enregistrés.
alter table public.vehicules_transporteur
  add column if not exists photos_vehicule_urls text[] not null default '{}';

update public.vehicules_transporteur
set photos_vehicule_urls = array[photo_vehicule_url]
where coalesce(array_length(photos_vehicule_urls, 1), 0) = 0
  and photo_vehicule_url is not null;

alter table public.vehicules_transporteur
  add constraint vehicules_transporteur_photos_vehicule_urls_max_five
  check (coalesce(array_length(photos_vehicule_urls, 1), 0) <= 10);
