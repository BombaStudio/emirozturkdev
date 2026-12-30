<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()

const normalizedPath = route.path.replace(/\/+$/, '') || '/'
const { data: project } = await useAsyncData(`project-${normalizedPath}`, () =>
  queryCollection('projects').path(normalizedPath).first(),
)

if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found' })
}

const siteUrl = computed(() => normalizeSiteUrl(config.public.siteUrl))

useSeoMeta({
  title: () => `${project.value?.title} — Emir Öztürk`,
  description: () => project.value?.summary || project.value?.subtitle || '',
  ogTitle: () => `${project.value?.title} — Emir Öztürk`,
  ogDescription: () => project.value?.summary || project.value?.subtitle || '',
  ogUrl: () => `${siteUrl.value}${normalizedPath}`,
})

const actionLinks = computed(() => {
  const links = project.value?.links
  if (!links) return []
  const defs = [
    { url: links.live, label: 'Live / Play', icon: 'lucide:external-link', canPrimary: true },
    { url: links.store, label: 'Google Play', icon: 'lucide:smartphone', canPrimary: true },
    { url: links.github, label: 'GitHub', icon: 'lucide:github', canPrimary: true },
    { url: links.jam, label: 'Game Jam / Hackathon', icon: 'lucide:trophy', canPrimary: false },
    { url: links.other, label: 'Link', icon: 'lucide:link', canPrimary: false },
  ]
  let assignedPrimary = false
  return defs
    .filter((item): item is typeof item & { url: string } => Boolean(item.url))
    .map((item) => {
      const primary = item.canPrimary && !assignedPrimary
      if (primary) assignedPrimary = true
      return { label: item.label, url: item.url, icon: item.icon, primary }
    })
})
</script>

<template>
  <article v-if="project" class="bg-canvas py-14 md:py-20">
    <div class="editorial-container max-w-4xl">
      <NuxtLink to="/projects" class="btn-ghost -ml-3 mb-8 text-xs">
        <Icon name="lucide:arrow-left" class="h-3.5 w-3.5" />
        Back to Projects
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
        <p class="eyebrow">Tech Stack</p>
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
