<script setup lang="ts">
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NAME_MIN = 2
const NAME_MAX = 100
const EMAIL_MAX = 254
const MESSAGE_MIN = 10
const MESSAGE_MAX = 3000

const { show: showToast, copy } = useToast()
const config = useRuntimeConfig()

const { data: profile } = await useAsyncData('profile', () =>
  queryCollection('profile').first(),
)

const form = reactive({
  name: '',
  email: '',
  message: '',
  website: '', // honeypot
})

const touched = reactive({
  name: false,
  email: false,
  message: false,
})

const submitting = ref(false)
const status = ref<'idle' | 'success' | 'error'>('idle')
const feedback = ref('')

function validateForm() {
  const e: { name?: string; email?: string; message?: string } = {}
  const name = form.name.trim()
  const email = form.email.trim()
  const message = form.message.trim()

  if (name.length < NAME_MIN || name.length > NAME_MAX) {
    e.name = `Name must be between ${NAME_MIN} and ${NAME_MAX} characters.`
  }
  if (email && (email.length > EMAIL_MAX || !EMAIL_RE.test(email))) {
    e.email = 'Please enter a valid email address.'
  }
  if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) {
    e.message = `Message must be between ${MESSAGE_MIN} and ${MESSAGE_MAX} characters.`
  }
  return e
}

const errors = computed(() => {
  const all = validateForm()
  return {
    name: touched.name ? all.name : undefined,
    email: touched.email ? all.email : undefined,
    message: touched.message ? all.message : undefined,
  }
})

async function handleSubmit() {
  status.value = 'idle'
  feedback.value = ''
  touched.name = true
  touched.email = true
  touched.message = true

  const validationErrors = validateForm()
  const firstError = validationErrors.name || validationErrors.email || validationErrors.message
  if (firstError) {
    status.value = 'error'
    feedback.value = firstError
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
    feedback.value = 'Your message has been sent. I will get back to you soon.'
    form.name = ''
    form.email = ''
    form.message = ''
    touched.name = false
    touched.email = false
    touched.message = false
    showToast('Message sent', 'success')
  }
  catch (err: unknown) {
    status.value = 'error'
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    feedback.value =
      fetchErr?.data?.statusMessage ||
      fetchErr?.statusMessage ||
      'Message could not be sent. Feel free to reach out via email directly.'
  }
  finally {
    submitting.value = false
  }
}

const siteUrl = computed(() => normalizeSiteUrl(config.public.siteUrl))

useSeoMeta({
  title: 'Contact — Emir Öztürk',
  description: 'Get in touch with Emir Öztürk for software engineering, game development, or research collaborations.',
  ogTitle: 'Contact — Emir Öztürk',
  ogUrl: () => `${siteUrl.value}/contact`,
})
</script>

<template>
  <div class="bg-canvas py-16 md:py-24">
    <div class="editorial-container">
      <div class="grid gap-12 lg:grid-cols-12">
        <!-- Left Info Column -->
        <div class="lg:col-span-5">
          <p class="eyebrow">Contact</p>
          <h1 class="mt-3 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Let's Work Together
          </h1>
          <p class="mt-4 text-base leading-[1.7] text-secondary">
            Send a message or email directly for full-stack web platforms, mobile apps, indie game projects, or academic research collaborations.
          </p>

          <!-- Direct Email Card -->
          <div class="mt-8 rounded-2xl border border-border bg-subtle p-5">
            <p class="eyebrow">Direct Email</p>
            <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
              <a
                :href="`mailto:${profile?.email}`"
                class="font-mono text-sm font-medium text-ink hover:underline"
              >
                {{ profile?.email }}
              </a>
              <button
                v-if="profile?.email"
                type="button"
                class="btn-secondary px-3 py-1.5 text-xs"
                @click="copy(profile.email, 'Email address')"
              >
                <Icon name="lucide:copy" class="h-3.5 w-3.5" />
                Copy
              </button>
            </div>
            <p class="mt-3 text-xs text-muted">
              Location: {{ profile?.location || 'Izmir, Turkey' }}
            </p>
          </div>

          <!-- Social Directory -->
          <div class="mt-8">
            <p class="eyebrow">Professional Links</p>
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
            <p class="eyebrow">Message Form</p>
            <p class="mt-2 text-sm text-muted">
              Your message is delivered straight to my Telegram inbox.
            </p>

            <!-- Honeypot -->
            <div class="hidden" aria-hidden="true">
              <label for="website">Website</label>
              <input id="website" v-model="form.website" type="text" tabindex="-1" autocomplete="off">
            </div>

            <div class="mt-6 space-y-5">
              <div>
                <label for="name" class="block text-xs font-semibold text-ink">
                  Full Name <span class="text-muted">*</span>
                </label>
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  required
                  :maxlength="NAME_MAX"
                  autocomplete="name"
                  placeholder="Your name"
                  class="mt-1.5 w-full rounded-control border border-border bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-action focus:outline-none"
                  @blur="touched.name = true"
                >
                <p v-if="errors.name" class="mt-1 text-xs text-secondary">{{ errors.name }}</p>
              </div>

              <div>
                <label for="email" class="block text-xs font-semibold text-ink">
                  Email <span class="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  :maxlength="EMAIL_MAX"
                  autocomplete="email"
                  placeholder="you@example.com"
                  class="mt-1.5 w-full rounded-control border border-border bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-action focus:outline-none"
                  @blur="touched.email = true"
                >
                <p v-if="errors.email" class="mt-1 text-xs text-secondary">{{ errors.email }}</p>
              </div>

              <div>
                <label for="message" class="block text-xs font-semibold text-ink">
                  Message <span class="text-muted">*</span>
                </label>
                <textarea
                  id="message"
                  v-model="form.message"
                  rows="5"
                  required
                  :maxlength="MESSAGE_MAX"
                  placeholder="A quick note about your project, idea, or question..."
                  class="mt-1.5 w-full resize-y rounded-control border border-border bg-canvas px-4 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-action focus:outline-none"
                  @blur="touched.message = true"
                />
                <p v-if="errors.message" class="mt-1 text-xs text-secondary">{{ errors.message }}</p>
              </div>
            </div>

            <div
              v-if="feedback"
              role="status"
              class="mt-5 rounded-control border px-4 py-3 text-xs font-medium"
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
                Typically replies within 24 hours.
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
                {{ submitting ? 'Sending...' : 'Send Message' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
