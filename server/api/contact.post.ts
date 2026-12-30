import { z } from 'zod'

const RATE_LIMIT_WINDOW_MS = 60 * 1000
const MAX_REQUESTS_PER_WINDOW = 5
const ipRequests = new Map<string, number[]>()

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100, 'Name must be at most 100 characters.'),
  email: z.string().trim().email('Please enter a valid email address.').max(254).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(3000, 'Message must be at most 3000 characters.'),
  website: z.string().optional(),
  hp: z.string().optional(),
})

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const windowStart = now - RATE_LIMIT_WINDOW_MS

  if (ipRequests.size > 5000) {
    for (const [key, timestamps] of ipRequests.entries()) {
      const valid = timestamps.filter((t) => t > windowStart)
      if (valid.length === 0) ipRequests.delete(key)
      else ipRequests.set(key, valid)
    }
  }

  const timestamps = (ipRequests.get(ip) || []).filter((t) => t > windowStart)
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    ipRequests.set(ip, timestamps)
    return true
  }
  timestamps.push(now)
  ipRequests.set(ip, timestamps)
  return false
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) || '127.0.0.1'

  if (isRateLimited(ip)) {
    setResponseHeader(event, 'Retry-After', 60)
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many requests. Please try again in a minute.',
    })
  }

  const contentLength = getRequestHeader(event, 'content-length')
  if (contentLength && Number.parseInt(contentLength, 10) > 10240) {
    throw createError({
      statusCode: 413,
      statusMessage: 'Payload too large (maximum 10KB).',
    })
  }

  const rawBody = await readBody(event).catch(() => null)
  const parsed = contactSchema.safeParse(rawBody)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid form data.',
    })
  }

  const { name, email, message, website, hp } = parsed.data

  // Honeypot anti-spam trap: silently accept bots
  if (website || hp) {
    return { ok: true, message: 'Message received.' }
  }

  const config = useRuntimeConfig(event)
  const token = config.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN
  const chatId = config.telegramChatId || process.env.TELEGRAM_CHAT_ID

  if (!token || !chatId || token.includes('your_telegram') || chatId.includes('your_telegram')) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Message delivery is currently unavailable. Please reach out via email directly.',
    })
  }

  let telegramText = `<b>emirozturkdev — New Contact Message</b>\n\n<b>Name:</b> ${escapeHtml(name)}\n<b>Message:</b>\n${escapeHtml(message)}`
  if (email) {
    telegramText += `\n\n<b>Email:</b> ${escapeHtml(email)}`
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      chat_id: chatId,
      text: telegramText,
      parse_mode: 'HTML',
    }),
  })

  if (!response.ok) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Failed to deliver your message. Please try again later.',
    })
  }

  return { ok: true, message: 'Your message has been sent successfully.' }
})
