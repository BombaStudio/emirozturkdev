<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()
const { show: showToast } = useToast()

const { data: paper } = await useAsyncData(`academic-${route.path}`, () =>
  queryCollection('academic').path(route.path).first(),
)

if (!paper.value) {
  throw createError({ statusCode: 404, statusMessage: 'Akademik çalışma bulunamadı' })
}

const siteUrl = computed(() => (config.public.siteUrl || 'https://emirozturkdev.vercel.app').replace(/\/$/, ''))

useSeoMeta({
  title: () => `${paper.value?.title} — Emir Öztürk`,
  description: () => paper.value?.methodSummary || '',
  ogTitle: () => paper.value?.title || '',
  ogDescription: () => paper.value?.findingsSummary || '',
  ogType: 'article',
  ogUrl: () => `${siteUrl.value}${route.path}`,
})

useHead({
  link: [{ rel: 'canonical', href: `${siteUrl.value}${route.path}` }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ScholarlyArticle',
          headline: paper.value?.title,
          name: paper.value?.title,
          datePublished: '2026-10-29',
          identifier: paper.value?.doi,
          url: paper.value?.mdpiUrl,
          sameAs: [paper.value?.doiUrl, paper.value?.researchGateUrl].filter(Boolean),
          isPartOf: {
            '@type': 'Periodical',
            name: 'Applied Nano',
            publisher: {
              '@type': 'Organization',
              name: 'MDPI',
            },
          },
          author: (paper.value?.authors || []).map((a) => ({
            '@type': 'Person',
            name: a.name,
            affiliation: {
              '@type': 'Organization',
              name: a.affiliation,
            },
          })),
        }),
      ),
    },
  ],
})

async function copyDoi() {
  if (!paper.value?.doi) return
  try {
    await navigator.clipboard.writeText(paper.value.doi)
    showToast('DOI kopyalandı')
  }
  catch {
    showToast('DOI kopyalanamadı')
  }
}
</script>

<template>
  <article v-if="paper" class="bg-canvas py-14 md:py-20">
    <div class="editorial-container max-w-4xl">
      <NuxtLink to="/#academic" class="btn-ghost -ml-3 mb-8 text-xs">
        <Icon name="lucide:arrow-left" class="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </NuxtLink>

      <!-- Editorial Header -->
      <header>
        <p class="eyebrow">
          Akademik Yayın · Hakemli Makale
        </p>

        <h1 class="mt-4 text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl sm:leading-[1.15]">
          {{ paper.title }}
        </h1>

        <p class="mt-4 text-sm font-medium text-secondary">
          {{ paper.citation }}
          <span v-if="paper.accessLabel"> · {{ paper.accessLabel }}</span>
          <span> · {{ paper.publishedDate }}</span>
        </p>

        <p v-if="paper.receivedDate || paper.acceptedDate" class="mt-1 font-mono text-xs text-muted">
          <template v-if="paper.receivedDate">Alındı: {{ paper.receivedDate }}</template>
          <template v-if="paper.receivedDate && paper.acceptedDate"> · </template>
          <template v-if="paper.acceptedDate">Kabul: {{ paper.acceptedDate }}</template>
        </p>

        <div class="mt-7 flex flex-wrap items-center gap-3">
          <a
            :href="paper.mdpiUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-primary"
          >
            MDPI'da Oku
            <Icon name="lucide:external-link" class="h-4 w-4" />
          </a>
          <a
            :href="paper.researchGateUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
          >
            ResearchGate
            <Icon name="lucide:external-link" class="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            class="btn-secondary font-mono text-xs"
            @click="copyDoi"
          >
            <Icon name="lucide:copy" class="h-3.5 w-3.5" />
            DOI: {{ paper.doi }}
          </button>
        </div>
      </header>

      <!-- Authors -->
      <section class="mt-10 rounded-2xl border border-border bg-subtle p-6">
        <p class="eyebrow">Yazarlar</p>
        <div class="mt-4 grid gap-4 sm:grid-cols-3">
          <div
            v-for="author in paper.authors"
            :key="author.name"
            class="rounded-xl border border-border bg-canvas p-4"
          >
            <span
              class="rounded-full px-2 py-0.5 font-mono text-[10px] font-medium"
              :class="
                author.isPrimary
                  ? 'bg-action text-white'
                  : 'border border-border bg-subtle text-secondary'
              "
            >
              {{ author.role }}
            </span>
            <p class="mt-2.5 text-sm font-semibold text-ink">{{ author.name }}</p>
            <p class="mt-1 text-xs leading-relaxed text-muted">{{ author.affiliation }}</p>
          </div>
        </div>
      </section>

      <!-- Two-column Method & Findings -->
      <section class="mt-8 grid gap-5 md:grid-cols-2">
        <div class="card-tonal p-6">
          <p class="eyebrow">Yöntem & Hesaplama Altyapısı</p>
          <p class="mt-3 text-sm leading-[1.75] text-secondary">
            {{ paper.methodSummary }}
          </p>
          <div class="mt-4 flex flex-wrap gap-1.5">
            <span v-for="tag in paper.methodTags" :key="tag" class="pill-tag">
              {{ tag }}
            </span>
          </div>
        </div>

        <div class="card-tonal p-6">
          <p class="eyebrow">Doğrulanmış Temel Bulgular</p>
          <ul class="mt-3 space-y-2.5 text-sm leading-[1.7] text-secondary">
            <li
              v-for="(finding, index) in paper.keyFindings"
              :key="index"
              class="flex items-start gap-2.5"
            >
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-action" />
              <span>{{ finding }}</span>
            </li>
          </ul>
        </div>
      </section>

      <!-- Body -->
      <div class="prose-editorial mt-12 border-t border-border pt-10">
        <ContentRenderer :value="paper" />
      </div>
    </div>
  </article>
</template>

<style scoped>
.prose-editorial :deep(h2) {
  @apply mt-8 mb-3 text-xl font-semibold tracking-[-0.02em] text-ink;
}
.prose-editorial :deep(p) {
  @apply mb-4 text-sm leading-[1.8] text-secondary;
}
.prose-editorial :deep(ul),
.prose-editorial :deep(ol) {
  @apply mb-5 space-y-2 pl-5 text-sm leading-[1.75] text-secondary;
}
.prose-editorial :deep(ul) {
  @apply list-disc;
}
.prose-editorial :deep(ol) {
  @apply list-decimal;
}
.prose-editorial :deep(a) {
  @apply font-medium text-ink underline decoration-border-strong underline-offset-4 hover:decoration-ink;
}
</style>
