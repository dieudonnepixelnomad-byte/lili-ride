import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const patchSchema = z.object({
  lieu_label: z.string().trim().min(2).optional(),
  lieu_lat: z.number().optional().nullable(),
  lieu_lng: z.number().optional().nullable(),
  prix_jour: z.number().positive().optional(),
  description: z.string().optional().nullable(),
  disponible: z.boolean().optional(),
}).strict()

async function getOwned(supabase: Awaited<ReturnType<typeof createClient>>, id: string, userId: string) {
  const { data } = await supabase.from('vehicules').select('id, user_id').eq('id', id).single()
  if (!data || data.user_id !== userId) return null
  return data
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const owned = await getOwned(supabase, id, user.id)
  if (!owned) return NextResponse.json({ error: 'Introuvable ou accès refusé' }, { status: 404 })

  const body = await req.json()
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Données invalides', details: parsed.error.flatten() }, { status: 400 })

  // Vehicle identity, features and photographs are intentionally absent here.
  // They belong to vehicules_transporteur, the single verified vehicle record.
  const { error } = await supabase.from('vehicules').update({
    ...parsed.data,
    statut: 'en_attente',
    motif_moderation: null,
    modere_par: null,
    modere_le: null,
  }).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const owned = await getOwned(supabase, id, user.id)
  if (!owned) return NextResponse.json({ error: 'Introuvable ou accès refusé' }, { status: 404 })

  const { error } = await supabase.from('vehicules').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}
