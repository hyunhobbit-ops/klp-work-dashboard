// 디자인확인서 전자서명 — 맥미니 Supabase 엣지 함수 (https://api.klpkorea.cloud/functions/v1/sign)
// 원본은 klp-work-dashboard/edge/sign/index.ts → 맥미니 supabase/volumes/functions/sign/ 로 복사
//   (처음 만들 때·고친 뒤엔 `docker restart supabase-edge-functions`)
// 고객 화면 s.html#<token> 이 로그인 없이 부름. 토큰 하나 = 문서 하나. DB·저장소는 서비스 키로만 (migration 090)
//
// POST { action:'view',   token }                          → 문서 정보 + 그림 주소(1시간)
// POST { action:'sign',   token, name, method, sig, agree } → 서명 저장 (sig = PNG data URL)
// POST { action:'change', token, note }                     → 수정 요청

const SB_URL = Deno.env.get('SUPABASE_URL') || 'http://api-gw:8000'
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
const PUBLIC_STORAGE = 'https://api.klpkorea.cloud/storage/v1'
const SITE = 'https://klp-work-dashboard.vercel.app'
const ALLOWED_ORIGINS = [SITE, 'http://localhost:8790', 'http://127.0.0.1:8790']
const BUCKET = 'sign-docs'

function cors(req: Request) {
  const o = req.headers.get('origin') || ''
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(o) ? o : SITE,
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  }
}

async function sb(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  })
  if (!r.ok) throw new Error(`DB ${r.status}: ${(await r.text()).slice(0, 200)}`)
  const t = await r.text()
  return t ? JSON.parse(t) : null
}

async function signedUrl(path: string | null) {
  if (!path) return null
  const r = await fetch(`${SB_URL}/storage/v1/object/sign/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST',
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresIn: 3600 }),
  })
  if (!r.ok) return null
  const j = await r.json()
  const u = j.signedURL || j.signedUrl
  return u ? PUBLIC_STORAGE + (u.startsWith('/') ? u : '/' + u) : null
}

async function download(path: string) {
  const r = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
  })
  if (!r.ok) throw new Error('문서 그림을 읽지 못했습니다')
  return new Uint8Array(await r.arrayBuffer())
}

async function upload(path: string, bytes: Uint8Array, type: string) {
  const r = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST',
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': type, 'x-upsert': 'false' },
    body: bytes,
  })
  if (!r.ok) throw new Error('서명 저장 실패: ' + (await r.text()).slice(0, 120))
}

async function sha256(bytes: Uint8Array) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(h).map((b) => b.toString(16).padStart(2, '0')).join('')
}

function clientIp(req: Request) {
  const xff = req.headers.get('x-forwarded-for') || ''
  const ip = (xff.split(',')[0] || req.headers.get('x-real-ip') || '').trim().slice(0, 64)
  // 맥 Docker Desktop은 바깥 접속 주소를 내부 주소(172.18.0.1 등)로 바꿔 넘김 → 그런 값은 기록하지 않음
  return /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1|fc|fd)/i.test(ip) ? null : (ip || null)
}

// 직원 알림 — 대시보드 앱 푸시 (send-push 의 비밀값 경로, app_config.summary_secret)
async function push(targets: string[], title: string, body: string) {
  try {
    const rows = await sb(`app_config?select=value&key=eq.summary_secret`)
    const secret = rows && rows[0] && rows[0].value
    if (!secret) return
    const names = targets.filter(Boolean)
    const r = await fetch(`${SITE}/api/send-push`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-summary-secret': String(secret) },
      body: JSON.stringify({ title, body, url: '/', targets: names.length ? names : undefined }),
    })
    if (!r.ok) console.error('push 실패', r.status, (await r.text()).slice(0, 200))
  } catch (e) {
    console.error('push 실패', e)
  }
}

const FIELDS = 'id,company_id,token,doc_number,title,client_name,contact_name,doc_image_path,draft_paths,doc_hash,sign_box,status,created_by,created_at,expires_at,viewed_at,view_count,signer_name,signer_method,signature_path,signature_hash,signed_at,change_note,change_at'

async function findByToken(token: string) {
  if (!/^[0-9a-f]{64}$/.test(token)) return null
  const rows = await sb(`sign_requests?select=${FIELDS}&token=eq.${token}`)
  return rows && rows[0] ? rows[0] : null
}

function publicState(r: Record<string, unknown>) {
  const expired = r.status === 'pending' && new Date(String(r.expires_at)).getTime() < Date.now()
  return expired ? 'expired' : String(r.status)
}

Deno.serve(async (req) => {
  const h = cors(req)
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h })
  const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...h, 'Content-Type': 'application/json; charset=utf-8' } })
  if (req.method !== 'POST') return json({ error: 'POST만 됩니다' }, 405)

  let body: Record<string, unknown> = {}
  try {
    const raw = await req.text()
    if (raw.length > 1_500_000) return json({ error: '보낸 내용이 너무 큽니다' }, 413)
    body = JSON.parse(raw || '{}')
  } catch (_) { return json({ error: '잘못된 요청' }, 400) }

  try {
    const r = await findByToken(String(body.token || ''))
    if (!r) return json({ error: '링크가 올바르지 않거나 삭제되었습니다' }, 404)
    const state = publicState(r)
    const action = String(body.action || '')

    if (action === 'view') {
      if (r.status === 'pending') {
        await sb(`sign_requests?id=eq.${r.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ viewed_at: r.viewed_at || new Date().toISOString(), view_count: (Number(r.view_count) || 0) + 1 }),
        })
      }
      const open = state !== 'void' && state !== 'cancelled'
      return json({
        state,
        doc_number: r.doc_number, title: r.title, client_name: r.client_name, contact_name: r.contact_name,
        created_by: r.created_by, created_at: r.created_at, expires_at: r.expires_at,
        sign_box: r.sign_box, doc_hash: r.doc_hash,
        signer_name: r.signer_name, signed_at: r.signed_at, change_note: r.change_note, change_at: r.change_at,
        image_url: open ? await signedUrl(String(r.doc_image_path)) : null,
        sig_url: state === 'signed' ? await signedUrl(r.signature_path as string) : null,
        draft_urls: open ? (await Promise.all(((r.draft_paths as string[]) || []).slice(0, 12).map((p) => signedUrl(p)))).filter(Boolean) : [],
      })
    }

    if (action === 'sign') {
      if (state !== 'pending') return json({ error: '이미 처리되었거나 쓸 수 없는 링크입니다', state }, 409)
      const name = String(body.name || '').trim().replace(/\s+/g, ' ')
      const method = String(body.method || '')
      if (!body.agree) return json({ error: '확인 동의가 필요합니다' }, 400)
      if (name.length < 2 || name.length > 40) return json({ error: '서명하는 분 이름을 적어 주세요' }, 400)
      if (!['draw', 'stamp', 'type'].includes(method)) return json({ error: '서명 방법이 올바르지 않습니다' }, 400)
      const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.sig || ''))
      if (!m) return json({ error: '서명 그림이 없습니다' }, 400)
      const bin = Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))
      if (bin.length < 200 || bin.length > 900_000) return json({ error: '서명 그림 크기가 올바르지 않습니다' }, 400)
      if (!(bin[0] === 0x89 && bin[1] === 0x50 && bin[2] === 0x4e && bin[3] === 0x47)) return json({ error: 'PNG 그림이 아닙니다' }, 400)

      // 요청 뒤 문서 그림이 바뀌지 않았는지 지문 대조
      const docHash = await sha256(await download(String(r.doc_image_path)))
      if (docHash !== r.doc_hash) return json({ error: '문서 확인에 실패했습니다. 담당자에게 문의해 주세요' }, 409)

      const dir = String(r.doc_image_path).replace(/\/[^/]+$/, '')
      const sigPath = `${dir}/signature.png`
      await upload(sigPath, bin, 'image/png')
      const now = new Date().toISOString()
      const upd = await sb(`sign_requests?id=eq.${r.id}&status=eq.pending`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          status: 'signed', signer_name: name, signer_method: method,
          signature_path: sigPath, signature_hash: await sha256(bin),
          signed_at: now, signed_ip: clientIp(req), signed_ua: (req.headers.get('user-agent') || '').slice(0, 300),
        }),
      })
      if (!upd || !upd.length) return json({ error: '이미 처리된 링크입니다' }, 409)
      await push([String(r.created_by)], '✍️ 디자인확인서 서명 완료', `${r.client_name} · ${name}님이 서명했어요 (${r.title})`)
      return json({ ok: true, state: 'signed', signed_at: now, signer_name: name, sig_url: await signedUrl(sigPath) })
    }

    if (action === 'change') {
      if (state !== 'pending') return json({ error: '이미 처리되었거나 쓸 수 없는 링크입니다', state }, 409)
      const note = String(body.note || '').trim()
      if (note.length < 2 || note.length > 2000) return json({ error: '고칠 내용을 적어 주세요' }, 400)
      const now = new Date().toISOString()
      const upd = await sb(`sign_requests?id=eq.${r.id}&status=eq.pending`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ status: 'change_requested', change_note: note, change_at: now, signed_ip: clientIp(req), signed_ua: (req.headers.get('user-agent') || '').slice(0, 300) }),
      })
      if (!upd || !upd.length) return json({ error: '이미 처리된 링크입니다' }, 409)
      await push([String(r.created_by)], '✏️ 디자인확인서 수정 요청', `${r.client_name}: ${note.slice(0, 80)}`)
      return json({ ok: true, state: 'change_requested', change_at: now })
    }

    return json({ error: '알 수 없는 요청' }, 400)
  } catch (e) {
    console.error('sign 오류', e)
    return json({ error: '처리 중 오류가 났습니다. 잠시 뒤 다시 해 주세요' }, 500)
  }
})
