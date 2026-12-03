/** @jest-environment node */
import Redis from 'ioredis'
import { activityRedis, redisActivityStore } from '@/lib/activities/redisStore'
jest.mock('ioredis', () => jest.fn())

test('website lookups omit mini program events while the old activity index is shared', async () => {
  const website = JSON.stringify({ hostId: 'clerk:site', id: 'site' })
  const mini = JSON.stringify({ hostId: 'wx:app:mini', id: 'mini' })
  const store = redisActivityStore({
    get: jest.fn().mockResolvedValue(mini),
    mget: jest.fn().mockResolvedValue([mini, website, null])
  })

  await expect(store.get('mini')).resolves.toBeNull()
  await expect(store.getMany(['mini', 'site', 'deleted'])).resolves.toEqual([
    null, website, null
  ])
})

test('a terminated Redis client is recreated on the next request and errors are handled', () => {
  const original = process.env.REDIS_URL
  process.env.REDIS_URL = 'redis://localhost:6379'
  const first = { status: 'ready', on: jest.fn() }
  const recovered = { status: 'connecting', on: jest.fn() }
  Redis.mockReturnValueOnce(first).mockReturnValueOnce(recovered)
  try {
    expect(activityRedis()).toBe(first)
    expect(activityRedis()).toBe(first)
    first.status = 'end'
    expect(activityRedis()).toBe(recovered)
    expect(activityRedis()).toBe(recovered)
    expect(Redis).toHaveBeenCalledTimes(2)
    expect(recovered.on).toHaveBeenCalledWith('error', expect.any(Function))
  } finally {
    if (original === undefined) delete process.env.REDIS_URL
    else process.env.REDIS_URL = original
  }
})
