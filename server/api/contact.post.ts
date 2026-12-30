import { z } from 'zod'

const RATE_LIMIT_WINDOW_MS = 60 * 1000
const MAX_REQUESTS_PER_WINDOW = 5
const ipRequests = new Map<string, number[]>()

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Ad soyad en az 2 karakter olmalıdır.').max(100, 'Ad soyad en fazla 100 karakter olabilir.'),
  email: z.string().trim().email('Geçerli bir e-posta adresi girin.').max(254).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Mesajınız en az 10 karakter olmalıdır.').max(3000, 'Mesajınız en fazla 3000 karakter olabilir.'),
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
  const ip =
    getRequestHeader(event, 'x-forwarded-for')?.split(',')[0]?.trim() ||
    getRequestHeader(event, 'x-real-ip') ||
    '127.0.0.1'

  if (isRateLimited(ip)) {
    setResponseHeader(event, 'Retry-After', 60)
    throw createError({
      statusCode: 429,
      statusMessage: 'Çok fazla istek gönderildi. Lütfen bir dakika sonra tekrar deneyin.',
    })
  }

  const contentLength = getRequestHeader(event, 'content-length')
  if (contentLength && Number.parseInt(contentLength, 10) > 10240) {
    throw createError({
      statusCode: 413,
      statusMessage: 'İstek boyutu çok büyük (maksimum 10KB).',
    })
  }

  const rawBody = await readBody(event).catch(() => null)
  const parsed = contactSchema.safeParse(rawBody)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Geçersiz form verisi.',
    })
  }

  const { name, email, message, website, hp } = parsed.data

  // Honeypot anti-spam trap: silently accept bots
  if (website || hp) {
    return { ok: true, message: 'Mesajınız alındı.' }
  }

  const config = useRuntimeConfig(event)
  const token = config.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN
  const chatId = config.telegramChatId || process.env.TELEGRAM_CHAT_ID

  if (!token || !chatId || token.includes('your_telegram') || chatId.includes('your_telegram')) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Mesaj iletim servisi şu anda yapılandırılmamış. Lütfen doğrudan e-posta ile ulaşın.',
    })
  }

  let telegramText = `<b>emirozturkdev — Yeni İletişim Mesajı</b>\n\n<b>Ad:</b> ${escapeHtml(name)}\n<b>Mesaj:</b>\n${escapeHtml(message)}`
  if (email) {
    telegramText += `\n\n<b>E-posta:</b> ${escapeHtml(email)}`
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: telegramText,
      parse_mode: 'HTML',
    }),
  })

  if (!response.ok) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Mesaj iletilemedi. Lütfen daha sonra tekrar deneyin.',
    })
  }

  return { ok: true, message: 'Mesajınız başarıyla gönderildi.' }
})
