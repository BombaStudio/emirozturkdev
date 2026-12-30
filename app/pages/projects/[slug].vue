<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()

const { data: project } = await useAsyncData(`project-${route.path}`, () =>
  queryCollection('projects').path(route.path).first(),
)

if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Proje bulunamadı' })
}

const siteUrl = computed(() => (config.public.siteUrl || 'https://emirozturkdev.vercel.app').replace(/\/$/, ''))

useSeoMeta({
  title: () => `${project.value?.title} — Emir Öztürk`,
  description: () => project.value?.summary || project.value?.subtitle || '',
  ogTitle: () => `${project.value?.title} — Emir Öztürk`,
  ogDescription: () => project.value?.summary || project.value?.subtitle || '',
  ogUrl: () => `${siteUrl.value}${route.path}`,
})

useHead({
  link: [{ rel: 'canonical', href: `${siteUrl.value}${route.path}` }],
})

const actionLinks = computed(() => {
  const links = project.value?.links
  if (!links) return []
  const items: Array<{ label: string; url: string; icon: string; primary?: boolean }> = []
  if (links.live) items.push({ label: 'Canlı / Oyna', url: links.live, icon: 'lucide:external-link', primary: true })
  if (links.store) items.push({ label: 'Google Play', url: links.store, icon: 'lucide:smartphone', primary: !links.live })
  if (links.github) items.push({ label: 'GitHub', url: links.github, icon: 'lucide:github', primary: items.length === 0 })
  if (links.jam) items.push({ label: 'Game Jam / Hackathon', url: links.jam, icon: 'lucide:trophy' })
  if (links.other) items.push({ label: 'Bağlantı', url: links.other, icon: 'lucide:link' })
  return items
})
</script>

<template>
  <article v-if="project" class="bg-canvas py-14 md:py-20">
    <div class="editorial-container max-w-4xl">
      <NuxtLink to="/projects" class="btn-ghost -ml-3 mb-8 text-xs">
        <Icon name="lucide:arrow-left" class="h-3.5 w-3.5" />
        Tüm Projelere Dön
      </NuxtLink>

      <!-- Header -->
      <header>
        <div class="flex flex-wrap items-center gap-2">
          <span v-for="cat in project.categories" :key="cat" class="pill-tag">
            {{ cat }}
          </span>
          <span class="font-mono text-xs text-muted">
            {{ formatProjectDate(project.date) }}
          </span>
          <span v-if="project.status" class="pill-tag">
            {{ project.status }}
          </span>
        </div>

        <h1 class="mt-5 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
          {{ project.title }}
        </h1>

        <p class="mt-3 text-lg text-secondary">
          {{ project.subtitle }}
        </p>

        <div v-if="actionLinks.length" class="mt-7 flex flex-wrap gap-3">
          <a
            v-for="link in actionLinks"
            :key="link.url"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
            :class="link.primary ? 'btn-primary' : 'btn-secondary'"
          >
            <Icon :name="link.icon" class="h-4 w-4" />
            {{ link.label }}
          </a>
        </div>
      </header>

      <!-- Cover -->
      <div class="mt-10">
        <ProjectCover
          :title="project.title"
          :category="project.categories[0]"
          :cover-image="project.coverImage"
          :monogram="project.monogram"
          large
        />
      </div>

      <!-- Tech Stack -->
      <section class="mt-10 border-y border-border py-6">
        <p class="eyebrow">Teknoloji Yığını</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <span v-for="tech in project.techStack" :key="tech" class="pill-tag">
            {{ tech }}
          </span>
        </div>
      </section>

      <!-- Markdown Content -->
      <div class="prose-editorial mt-10">
        <ContentRenderer :value="project" />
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
.prose-editorial :deep(ul) {
  @apply mb-5 list-disc space-y-2 pl-5 text-sm leading-[1.75] text-secondary;
}
.prose-editorial :deep(li strong) {
  @apply font-semibold text-ink;
}
.prose-editorial :deep(code) {
  @apply rounded border border-border bg-subtle px-1.5 py-0.5 font-mono text-xs text-ink;
}
</style>
