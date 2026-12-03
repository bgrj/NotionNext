import { createHash } from 'node:crypto'
import { getAuth } from '@clerk/nextjs/server'
import { getClerkClient } from '@/lib/beings/clerkClient'
import { fail, text } from '@/lib/activity-rules/activities'

export async function resolveActivityActor(req) {
  let userId = null
  try {
    userId = getAuth(req).userId
  } catch {
    /* Public reads work without Clerk configuration. */
  }
  if (!userId) return null
  if (!['create', 'message'].includes(req.body?.action))
    return { id: `clerk:${userId}`, name: '一位共读者', platform: 'web' }
  const client = await getClerkClient()
  const user = await client.users.getUser(userId)
  return {
    id: `clerk:${userId}`,
    name:
      text(user.publicMetadata?.name || user.firstName || user.username, 30) ||
      '一位共读者',
    platform: 'web'
  }
}
export async function limitActivityRequest(redis, actor, req) {
  const address = String(
    req.headers['x-forwarded-for'] || req.socket?.remoteAddress || ''
  )
    .split(',')[0]
    .trim()
  const digest = createHash('sha256')
    .update(actor?.id || address)
    .digest('hex')
  const key = `wuzai:rate:web:v1:${digest}:${Math.floor(Date.now() / 60000)}`
  const hits = Number(
    await redis.eval(
      "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],120) end; return n",
      1,
      key
    )
  )
  if (hits > (req.method === 'GET' ? 120 : 60))
    fail('rate_limit', '操作有点频繁，请稍后再试。', 429)
}
