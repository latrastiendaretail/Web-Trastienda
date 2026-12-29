import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { env } from '@/lib/env'

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${env('CRON_SECRET')}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServiceClient()
  const { error } = await supabase.from('posts').select('id').limit(1)

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }

  // Contadores caducados de los formularios: si falla, avisamos pero no marcamos el cron como caído
  const { error: cleanupError } = await supabase
    .from('rate_limits')
    .delete()
    .lt('expires_at', new Date().toISOString())
  if (cleanupError) console.error('[keep-alive] No se limpiaron los contadores', cleanupError.message)

  return NextResponse.json({ ok: true, cleanup: !cleanupError, pingedAt: new Date().toISOString() })
}
