<script setup lang="ts">
const { show: showToast } = useToast()
const config = useRuntimeConfig()

const { data: profile } = await useAsyncData('profile-contact', () =>
  queryCollection('profile').first(),
)

const form = reactive({
  name: '',
  email: '',
  message: '',
  website: '', // honeypot
})

const submitting = ref(false)
const status = ref<'idle' | 'success' | 'error'>('idle')
const feedback = ref('')

const errors = computed(() => {
  const e: Record<string, string> = {}
  if (form.name.trim().length > 0 && form.name.trim().length < 2) {
    e.name = 'Ad soyad en az 2 karakter olmalıdır.'
  }
  if (form.email.trim().length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    e.email = 'Geçerli bir e-posta adresi girin.'
  }
  if (form.message.trim().length > 0 && form.message.trim().length < 10) {
    e.message = 'Mesajınız en az 10 karakter olmalıdır.'
  }
  return e
})

async function handleSubmit() {
  status.value = 'idle'
  feedback.value = ''

  if (form.name.trim().length < 2) {
    status.value = 'error'
    feedback.value = 'Lütfen adınızı ve soyadınızı girin.'
    return
  }
  if (form.message.trim().length < 10) {
    status.value = 'error'
    feedback.value = 'Lütfen en az 10 karakterlik bir mesaj yazın.'
    return
  }
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    status.value = 'error'
    feedback.value = 'Lütfen geçerli bir e-posta adresi girin.'
    return
  }

  submitting.value = true
  try {
    await $fetch('/api/contact', {
      method: 'POST',
      body: {
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
        website: form.website,
      },
    })
    status.value = 'success'
    feedback.value = 'Mesajınız iletildi. En kısa sürede dönüş yapacağım.'
    form.name = ''
    form.email = ''
    form.message = ''
    showToast('Mesajınız gönderildi')
  }
  catch (err: unknown) {
    status.value = 'error'
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    feedback.value =
      fetchErr?.data?.statusMessage ||
      fetchErr?.statusMessage ||
      'Mesaj gönderilemedi. Doğrudan e-posta ile ulaşabilirsiniz.'
  }
  finally {
    submitting.value = false
  }
}

async function copyEmail() {
  const email = profile.value?.email
  if (!email) return
  try {
    await navigator.clipboard.writeText(email)
    showToast('E-posta adresi kopyalandı')
  }
  catch {
    showToast('E-posta kopyalanamadı')
  }
}

const siteUrl = computed(() => (config.public.siteUrl || 'https://emirozturkdev.vercel.app').replace(/\/$/, ''))

useSeoMeta({
  title: 'İletişim — Emir Öztürk',
  description: 'Yazılım, oyun geliştirme veya araştırma iş birlikleri için Emir Öztürk ile iletişime geçin.',
  ogTitle: 'İletişim — Emir Öztürk',
  ogUrl: () => `${siteUrl.value}/contact`,
})

useHead({
  link: [{ rel: 'canonical', href: `${siteUrl.value}/contact` }],
})
</script>

<template>
  <div class="bg-canvas py-16 md:py-24">
    <div class="editorial-container">
      <div class="grid gap-12 lg:grid-cols-12">
        <!-- Left Info Column -->
        <div class="lg:col-span-5">
          <p class="eyebrow">İletişim</p>
          <h1 class="mt-3 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Birlikte Çalışalım
          </h1>
          <p class="mt-4 text-base leading-[1.7] text-secondary">
            Full-stack web platformları, mobil uygulamalar, bağımsız oyun projeleri veya akademik araştırma iş birlikleri için mesaj bırakabilir ya da doğrudan e-posta gönderebilirsiniz.
          </p>

          <!-- Direct Email Card -->
          <div class="mt-8 rounded-2xl border border-border bg-subtle p-5">
            <p class="eyebrow">Doğrudan E-posta</p>
            <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
              <a
                :href="`mailto:${profile?.email}`"
                class="font-mono text-sm font-medium text-ink hover:underline"
              >
                {{ profile?.email }}
              </a>
              <button
                type="button"
                class="btn-secondary px-3 py-1.5 text-xs"
                @click="copyEmail"
              >
                <Icon name="lucide:copy" class="h-3.5 w-3.5" />
                Kopyala
              </button>
            </div>
            <p class="mt-3 text-xs text-muted">
              Konum: {{ profile?.location || 'İzmir, Türkiye' }}
            </p>
          </div>

          <!-- Social Directory -->
          <div class="mt-8">
            <p class="eyebrow">Profesyonel Bağlantılar</p>
            <ul class="mt-4 divide-y divide-border border-y border-border">
              <li v-for="link in profile?.socialLinks" :key="link.url">
                <a
                  :href="link.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex items-center justify-between py-3 text-sm text-secondary transition-colors hover:text-ink"
                >
                  <span class="font-medium text-ink">{{ link.label }}</span>
                  <span class="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                    {{ link.handle }}
                    <Icon name="lucide:arrow-up-right" class="h-3.5 w-3.5" />
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <!-- Right Form Column -->
        <div class="lg:col-span-7">
          <form
            class="card-tonal p-6 md:p-8"
            novalidate
            @submit.prevent="handleSubmit"
          >
            <p class="eyebrow">Mesaj Formu</p>
            <p class="mt-2 text-sm text-muted">
              Mesajınız doğrudan Telegram bildirim hattıma iletilir.
            </p>

            <!-- Honeypot -->
            <div class="hidden" aria-hidden="true">
              <label for="website">Website</label>
              <input id="website" v-model="form.website" type="text" tabindex="-1" autocomplete="off">
            </div>

            <div class="mt-6 space-y-5">
              <div>
                <label for="name" class="block text-xs font-semibold text-ink">
                  Ad Soyad <span class="text-muted">*</span>
                </label>
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  required
                  autocomplete="name"
                  placeholder="Adınız ve soyadınız"
                  class="mt-1.5 w-full rounded-[10px] border border-border bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-action focus:outline-none"
                >
                <p v-if="errors.name" class="mt-1 text-xs text-secondary">{{ errors.name }}</p>
              </div>

              <div>
                <label for="email" class="block text-xs font-semibold text-ink">
                  E-posta <span class="font-normal text-muted">(opsiyonel)</span>
                </label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  autocomplete="email"
                  placeholder="ornek@alanadi.com"
                  class="mt-1.5 w-full rounded-[10px] border border-border bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-action focus:outline-none"
                >
                <p v-if="errors.email" class="mt-1 text-xs text-secondary">{{ errors.email }}</p>
              </div>

              <div>
                <label for="message" class="block text-xs font-semibold text-ink">
                  Mesajınız <span class="text-muted">*</span>
                </label>
                <textarea
                  id="message"
                  v-model="form.message"
                  rows="5"
                  required
                  placeholder="Projeniz, iş birliği fikriniz veya sorunuz hakkında kısa bilgi..."
                  class="mt-1.5 w-full resize-y rounded-[10px] border border-border bg-canvas px-4 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-action focus:outline-none"
                />
                <p v-if="errors.message" class="mt-1 text-xs text-secondary">{{ errors.message }}</p>
              </div>
            </div>

            <div
              v-if="feedback"
              role="status"
              class="mt-5 rounded-[10px] border px-4 py-3 text-xs font-medium"
              :class="
                status === 'success'
                  ? 'border-border-strong bg-surface text-ink'
                  : 'border-border-strong bg-subtle text-secondary'
              "
            >
              {{ feedback }}
            </div>

            <div class="mt-6 flex items-center justify-between gap-4">
              <p class="text-xs text-muted">
                Yanıt süresi genellikle 24 saat içindedir.
              </p>
              <button
                type="submit"
                class="btn-primary"
                :disabled="submitting"
              >
                <Icon
                  :name="submitting ? 'lucide:loader-2' : 'lucide:send'"
                  class="h-4 w-4"
                  :class="{ 'animate-spin': submitting }"
                />
                {{ submitting ? 'Gönderiliyor...' : 'Mesaj Gönder' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
