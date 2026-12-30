import crypto from 'node:crypto'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const webhookSecret = config.githubWebhookSecret || process.env.GITHUB_WEBHOOK_SECRET

  if (!webhookSecret) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Webhook secret is not configured on this server.',
    })
  }

  const signature = getRequestHeader(event, 'x-hub-signature-256')
  if (!signature) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Missing x-hub-signature-256 header',
    })
  }

  const rawBody = await readRawBody(event, 'utf8')
  const hmac = crypto.createHmac('sha256', webhookSecret)
  const digest = `sha256=${hmac.update(rawBody || '').digest('hex')}`

  const sigBuffer = Buffer.from(signature)
  const digestBuffer = Buffer.from(digest)

  if (
    sigBuffer.length !== digestBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, digestBuffer)
  ) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid webhook signature',
    })
  }

  const ghEvent = getRequestHeader(event, 'x-github-event')
  if (ghEvent === 'ping') {
    return { ok: true, message: 'PONG! GitHub webhook connection verified.' }
  }

  return {
    ok: true,
    received: true,
    event: ghEvent || 'unknown',
    timestamp: new Date().toISOString(),
  }
})
