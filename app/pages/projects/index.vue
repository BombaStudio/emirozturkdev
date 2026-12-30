<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()

const { data: projects } = await useAsyncData('projects-catalog', () =>
  queryCollection('projects').all(),
)

const selectedCategory = ref<string>(slugToCategory(typeof route.query.category === 'string' ? route.query.category : undefined))
const searchQuery = ref<string>(typeof route.query.q === 'string' ? route.query.q : '')
const featuredOnly = ref<boolean>(route.query.featured === '1')

const allItems = computed(() => projects.value || [])
const counts = computed(() => countByCategory(allItems.value))

const filteredItems = computed(() =>
  filterProjects(allItems.value, {
    category: selectedCategory.value,
    query: searchQuery.value,
    featuredOnly: featuredOnly.value,
  }),
)

const yearGroups = computed(() => groupProjectsByYear(filteredItems.value))

function syncUrl() {
  const query: Record<string, string> = {}
  if (selectedCategory.value !== 'Tümü') query.category = categoryToSlug(selectedCategory.value)
  if (searchQuery.value.trim()) query.q = searchQuery.value.trim()
  if (featuredOnly.value) query.featured = '1'
  router.replace({ query })
}

watch([selectedCategory, searchQuery, featuredOnly], syncUrl)

function selectCategory(label: string) {
  selectedCategory.value = label
}

function resetFilters() {
  selectedCategory.value = 'Tümü'
  searchQuery.value = ''
  featuredOnly.value = false
}

const siteUrl = computed(() => (config.public.siteUrl || 'https://emirozturkdev.vercel.app').replace(/\/$/, ''))

useSeoMeta({
  title: 'Projelerim — Emir Öztürk',
  description: 'Web, mobil, yapay zekâ, Web3 ve oyun geliştirme alanlarında kronolojik proje kataloğu.',
  ogTitle: 'Projelerim — Emir Öztürk',
  ogDescription: 'Kronolojik sıralı, kategori filtreli proje kataloğu.',
  ogUrl: () => `${siteUrl.value}/projects`,
})

useHead({
  link: [{ rel: 'canonical', href: `${siteUrl.value}/projects` }],
})
</script>

<template>
  <div class="bg-canvas py-16 md:py-24">
    <div class="editorial-container">
      <!-- Header -->
      <header class="max-w-2xl">
        <p class="eyebrow">Katalog · {{ allItems.length }} Proje</p>
        <h1 class="mt-3 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
          Projelerim
        </h1>
        <p class="mt-3 text-base leading-[1.7] text-secondary">
          Web platformları, yayınlanmış tarayıcı ve mobil oyunlar, yapay zekâ araçları, Rust tabanlı oyun motoru ve game jam gönderimlerinin kronolojik arşivi.
        </p>
      </header>

      <!-- Filter Toolbar -->
      <section class="mt-10 space-y-4 rounded-2xl border border-border bg-subtle p-4 md:p-5" aria-label="Proje filtreleri">
        <!-- Category Pills -->
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="rounded-full border px-3.5 py-1.5 text-xs font-medium pressable"
            :class="
              selectedCategory === 'Tümü'
                ? 'border-action bg-action text-white'
                : 'border-border bg-canvas text-secondary hover:bg-surface hover:text-ink'
            "
            @click="selectCategory('Tümü')"
          >
            Tümü
            <span class="ml-1.5 font-mono opacity-80">{{ counts['Tümü'] || 0 }}</span>
          </button>

          <button
            v-for="option in CATEGORY_OPTIONS"
            :key="option.slug"
            type="button"
            class="rounded-full border px-3.5 py-1.5 text-xs font-medium pressable"
            :class="
              selectedCategory === option.label
                ? 'border-action bg-action text-white'
                : 'border-border bg-canvas text-secondary hover:bg-surface hover:text-ink'
            "
            @click="selectCategory(option.label)"
          >
            {{ option.label }}
            <span class="ml-1.5 font-mono opacity-80">{{ counts[option.label] || 0 }}</span>
          </button>
        </div>

        <!-- Search & Featured Toggle -->
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div class="relative flex-1">
            <Icon
              name="lucide:search"
              class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Proje adı, teknoloji veya özet ara..."
              aria-label="Proje ara"
              class="w-full rounded-[10px] border border-border bg-canvas py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-action focus:outline-none"
            >
          </div>

          <button
            type="button"
            class="inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] border px-4 py-2.5 text-xs font-medium pressable"
            :class="
              featuredOnly
                ? 'border-action bg-action text-white'
                : 'border-border bg-canvas text-secondary hover:bg-surface hover:text-ink'
            "
            :aria-pressed="featuredOnly"
            @click="featuredOnly = !featuredOnly"
          >
            <Icon name="lucide:star" class="h-3.5 w-3.5" />
            Öne Çıkanlar
          </button>

          <button
            v-if="selectedCategory !== 'Tümü' || searchQuery || featuredOnly"
            type="button"
            class="btn-ghost shrink-0 text-xs"
            @click="resetFilters"
          >
            Temizle
          </button>
        </div>
      </section>

      <!-- Results Count -->
      <p class="mt-6 font-mono text-xs text-muted">
        {{ filteredItems.length }} proje listeleniyor
      </p>

      <!-- Chronological Year Groups -->
      <div v-if="yearGroups.length" class="mt-8 space-y-14">
        <section v-for="group in yearGroups" :key="group.year">
          <div class="mb-6 flex items-center gap-4">
            <h2 class="font-mono text-lg font-semibold tracking-[-0.02em] text-ink">
              {{ group.year }}
            </h2>
            <div class="h-px flex-1 bg-border" />
            <span class="font-mono text-xs text-muted">
              {{ group.projects.length }} çalışma
            </span>
          </div>

          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <NuxtLink
              v-for="project in group.projects"
              :key="project.id"
              :to="project.path"
              class="group card-tonal card-tonal-hover flex flex-col overflow-hidden"
            >
              <ProjectCover
                :title="project.title"
                :category="project.categories[0]"
                :cover-image="project.coverImage"
                :monogram="project.monogram"
              />
              <div class="flex flex-1 flex-col p-5">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono text-[11px] text-muted">
                    {{ formatProjectDate(project.date) }}
                  </span>
                  <span
                    v-if="project.featured"
                    class="rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10px] font-medium text-secondary"
                  >
                    Öne Çıkan
                  </span>
                </div>

                <h3 class="mt-2.5 text-base font-semibold tracking-[-0.015em] text-ink">
                  {{ project.title }}
                </h3>
                <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-secondary">
                  {{ project.subtitle }}
                </p>

                <div class="mt-auto flex flex-wrap gap-1.5 pt-4">
                  <span
                    v-for="tech in project.techStack.slice(0, 3)"
                    :key="tech"
                    class="pill-tag"
                  >
                    {{ tech }}
                  </span>
                </div>
              </div>
            </NuxtLink>
          </div>
        </section>
      </div>

      <!-- Empty State -->
      <div
        v-else
        class="mt-12 rounded-2xl border border-border bg-subtle px-6 py-16 text-center"
      >
        <p class="text-base font-semibold text-ink">
          Filtreyle eşleşen proje bulunamadı
        </p>
        <p class="mt-2 text-sm text-muted">
          Farklı bir kategori veya arama terimi deneyebilirsiniz.
        </p>
        <button type="button" class="btn-secondary mt-6" @click="resetFilters">
          Filtreleri Sıfırla
        </button>
      </div>
    </div>
  </div>
</template>
