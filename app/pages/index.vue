<script setup lang="ts">
const { copy } = useToast()
const config = useRuntimeConfig()

const [
  { data: profile },
  { data: experiences },
  { data: academicPaper },
  { data: educationList },
  { data: certificates },
  { data: featuredPool },
  { data: projectCount },
] = await Promise.all([
  useAsyncData('profile', () => queryCollection('profile').first()),
  useAsyncData('experiences', () => queryCollection('experience').order('order', 'ASC').all()),
  useAsyncData('academic-home', () =>
    queryCollection('academic')
      .select(
        'path',
        'title',
        'journal',
        'citation',
        'publishedDate',
        'accessLabel',
        'doi',
        'mdpiUrl',
        'methodTags',
        'methodSummary',
        'findingsSummary',
      )
      .first(),
  ),
  useAsyncData('education', () => queryCollection('education').order('order', 'ASC').all()),
  useAsyncData('certificates', () => queryCollection('certificates').order('order', 'ASC').all()),
  useAsyncData('projects-featured', () =>
    queryCollection('projects')
      .where('featured', '=', true)
      .select('id', 'path', 'title', 'subtitle', 'summary', 'date', 'year', 'categories', 'coverImage', 'monogram', 'techStack', 'featured')
      .all(),
  ),
  useAsyncData('projects-count', () => queryCollection('projects').count()),
])

const featuredProjects = computed(() =>
  sortProjectsChronologically(featuredPool.value || []).slice(0, 4),
)

const siteUrl = computed(() => normalizeSiteUrl(config.public.siteUrl))

useSeoMeta({
  title: 'Emir Öztürk — Full-Stack Web, Mobile & Game Developer · Physics Researcher',
  description: () =>
    profile.value?.heroLead ||
    'Portfolio of Emir Öztürk — combining a physics background at Ege University with full-stack web, mobile, AI, and game development.',
  ogTitle: 'Emir Öztürk — Portfolio',
  ogDescription: () =>
    profile.value?.heroLead ||
    'Full-Stack Web, Mobile & Game Developer · Physics Researcher',
  ogUrl: () => `${siteUrl.value}/`,
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: profile.value?.name || 'Emir Öztürk',
          jobTitle: profile.value?.title || 'Full-Stack Web, Mobile & Game Developer · Physics Researcher',
          url: siteUrl.value,
          email: profile.value?.email ? `mailto:${profile.value.email}` : undefined,
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Izmir',
            addressCountry: 'TR',
          },
          alumniOf: {
            '@type': 'CollegeOrUniversity',
            name: 'Ege University',
          },
          sameAs: (profile.value?.socialLinks || []).map((l) => l.url),
        }),
      ),
    },
  ],
})

const SOCIAL_ICON_MAP: Record<string, string> = {
  github: 'lucide:github',
  linkedin: 'lucide:linkedin',
  orcid: 'lucide:book-open',
  researchgate: 'lucide:flask-conical',
  'google play developer': 'lucide:smartphone',
  'itch.io': 'lucide:gamepad-2',
  youtube: 'lucide:youtube',
  'x (twitter)': 'lucide:at-sign',
  fiuby: 'lucide:joystick',
  'buy me a coffee': 'lucide:coffee',
}

function socialIcon(label: string): string {
  return SOCIAL_ICON_MAP[label.toLowerCase()] || 'lucide:globe'
}
</script>

<template>
  <div>
    <!-- 1. Hero & About -->
    <section class="border-b border-border bg-canvas py-20 md:py-28">
      <div class="editorial-container">
        <div class="max-w-3xl">
          <p class="eyebrow">
            {{ profile?.location || 'Izmir, Turkey' }} · {{ profile?.graduationStatus || 'Ege University Physics' }}
          </p>

          <h1 class="mt-5 text-4xl font-bold tracking-[-0.03em] text-ink sm:text-5xl md:text-[3.5rem] md:leading-[1.06]">
            {{ profile?.name || 'Emir Öztürk' }}
          </h1>

          <p class="mt-3 text-lg font-medium text-secondary sm:text-xl">
            {{ profile?.title }}
          </p>

          <p class="mt-6 max-w-2xl text-base leading-[1.7] text-secondary">
            {{ profile?.heroLead }}
          </p>

          <div class="mt-9 flex flex-wrap items-center gap-3">
            <NuxtLink to="/projects" class="btn-primary">
              Browse Projects
              <Icon name="lucide:arrow-right" class="h-4 w-4" />
            </NuxtLink>
            <NuxtLink to="/contact" class="btn-secondary">
              Get in Touch
            </NuxtLink>
          </div>
        </div>

        <div
          v-if="profile?.aboutParagraphs?.length"
          class="mt-14 grid gap-6 border-t border-border pt-10 md:grid-cols-3"
        >
          <p
            v-for="(paragraph, index) in profile.aboutParagraphs"
            :key="index"
            class="text-sm leading-[1.75] text-secondary"
          >
            {{ paragraph }}
          </p>
        </div>
      </div>
    </section>

    <!-- 2. Experience -->
    <section id="experience" class="border-b border-border bg-subtle py-20 md:py-24">
      <div class="editorial-container">
        <div class="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p class="eyebrow">Career</p>
            <h2 class="mt-2 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl">
              Experience
            </h2>
          </div>
          <p class="text-sm text-muted">
            Current and completed roles in chronological order
          </p>
        </div>

        <div class="mt-10 space-y-4">
          <article
            v-for="exp in experiences"
            :key="exp.id"
            class="card-tonal p-6 md:p-7"
          >
            <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div class="flex flex-wrap items-center gap-2.5">
                  <h3 class="text-lg font-semibold tracking-[-0.015em] text-ink">
                    {{ exp.role }}
                  </h3>
                  <span
                    v-if="exp.current"
                    class="inline-flex items-center rounded-full border border-action/15 bg-action px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-white"
                  >
                    Current
                  </span>
                </div>
                <p class="mt-1 text-sm font-medium text-secondary">
                  {{ exp.company }}
                  <span class="text-muted">· {{ exp.employmentType }}<template v-if="exp.workModel"> · {{ exp.workModel }}</template></span>
                </p>
              </div>

              <div class="shrink-0 text-left sm:text-right">
                <p class="font-mono text-xs font-medium text-secondary">
                  {{ exp.startDate }} – {{ exp.endDate }}
                </p>
                <p class="mt-0.5 text-xs text-muted">
                  {{ exp.location }}
                </p>
              </div>
            </div>

            <p class="mt-4 max-w-3xl text-sm leading-[1.7] text-secondary">
              {{ exp.summary }}
            </p>

            <ul v-if="exp.highlights?.length" class="mt-4 space-y-1.5 text-sm text-secondary">
              <li
                v-for="(item, idx) in exp.highlights"
                :key="idx"
                class="flex items-start gap-2.5"
              >
                <span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" />
                <span>{{ item }}</span>
              </li>
            </ul>

            <div v-if="exp.technologies?.length" class="mt-5 flex flex-wrap gap-1.5">
              <span v-for="tech in exp.technologies" :key="tech" class="pill-tag">
                {{ tech }}
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 3. Academic Publication Spotlight -->
    <section v-if="academicPaper" id="academic" class="border-b border-border bg-canvas py-20 md:py-24">
      <div class="editorial-container">
        <div class="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p class="eyebrow">Research & Publication</p>
            <h2 class="mt-2 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl">
              Academic Work
            </h2>
          </div>
          <p class="text-sm text-muted">
            International peer-reviewed journal article
          </p>
        </div>

        <article class="card-tonal mt-10 overflow-hidden bg-subtle p-6 md:p-9">
          <div class="flex flex-wrap items-center gap-2">
            <span class="pill-active">{{ academicPaper.journal }}</span>
            <span v-if="academicPaper.accessLabel" class="pill-tag">
              {{ academicPaper.accessLabel }}
            </span>
            <span class="font-mono text-xs text-muted">
              {{ academicPaper.publishedDate }}
            </span>
          </div>

          <h3 class="mt-5 max-w-4xl text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">
            {{ academicPaper.title }}
          </h3>

          <p class="mt-3 text-sm font-medium text-secondary">
            {{ academicPaper.citation }}
          </p>

          <p class="mt-4 max-w-3xl text-sm leading-[1.75] text-secondary">
            {{ academicPaper.methodSummary }}
          </p>
          <p class="mt-3 max-w-3xl text-sm leading-[1.75] text-secondary">
            {{ academicPaper.findingsSummary }}
          </p>

          <div class="mt-5 flex flex-wrap gap-1.5">
            <span v-for="tag in academicPaper.methodTags" :key="tag" class="pill-tag">
              {{ tag }}
            </span>
          </div>

          <div class="mt-7 flex flex-wrap items-center gap-3 border-t border-border pt-6">
            <NuxtLink :to="academicPaper.path" class="btn-primary">
              Read Summary
              <Icon name="lucide:arrow-right" class="h-4 w-4" />
            </NuxtLink>
            <a
              :href="academicPaper.mdpiUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-secondary"
            >
              Read on MDPI
              <Icon name="lucide:external-link" class="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              class="btn-secondary font-mono text-xs"
              @click="copy(academicPaper.doi, 'DOI')"
            >
              <Icon name="lucide:copy" class="h-3.5 w-3.5" />
              DOI: {{ academicPaper.doi }}
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- 4. Education & 5. Certificates / Awards -->
    <section id="education" class="border-b border-border bg-subtle py-20 md:py-24">
      <div class="editorial-container">
        <div class="grid gap-12 lg:grid-cols-12">
          <!-- Education -->
          <div class="lg:col-span-5">
            <p class="eyebrow">Academic Background</p>
            <h2 class="mt-2 text-2xl font-bold tracking-[-0.025em] text-ink">
              Education
            </h2>

            <div class="mt-8 space-y-4">
              <article
                v-for="edu in educationList"
                :key="edu.id"
                class="card-tonal p-6"
              >
                <span class="pill-tag">{{ edu.status }}</span>
                <h3 class="mt-4 text-lg font-semibold text-ink">
                  {{ edu.institution }}
                </h3>
                <p class="mt-1 text-sm font-medium text-secondary">
                  {{ edu.faculty }} — {{ edu.degree }}
                </p>
                <p class="mt-1 font-mono text-xs text-muted">
                  {{ edu.period }} · {{ edu.location }}
                </p>
                <p class="mt-4 text-sm leading-[1.7] text-secondary">
                  {{ edu.description }}
                </p>
                <div class="mt-4 flex flex-wrap gap-1.5">
                  <span v-for="area in edu.focusAreas" :key="area" class="pill-tag">
                    {{ area }}
                  </span>
                </div>
              </article>
            </div>
          </div>

          <!-- Certificates & Awards -->
          <div class="lg:col-span-7">
            <p class="eyebrow">Achievements & Programs</p>
            <h2 class="mt-2 text-2xl font-bold tracking-[-0.025em] text-ink">
              Certificates & Awards
            </h2>

            <div class="mt-8 grid gap-3 sm:grid-cols-2">
              <article
                v-for="cert in certificates"
                :key="cert.id"
                class="card-tonal flex flex-col justify-between p-5"
              >
                <div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="pill-tag">{{ cert.kind }}</span>
                    <span class="font-mono text-[11px] text-muted">{{ cert.date }}</span>
                  </div>
                  <h3 class="mt-3 text-sm font-semibold leading-snug text-ink">
                    {{ cert.title }}
                  </h3>
                  <p class="mt-1 text-xs font-medium text-muted">
                    {{ cert.issuer }}
                  </p>
                  <p class="mt-2.5 text-xs leading-relaxed text-secondary">
                    {{ cert.description }}
                  </p>
                </div>
                <a
                  v-if="cert.verificationUrl"
                  :href="cert.verificationUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-ink hover:underline"
                >
                  Verify
                  <Icon name="lucide:external-link" class="h-3 w-3" />
                </a>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Tech Stack -->
    <section id="skills" class="border-b border-border bg-canvas py-20 md:py-24">
      <div class="editorial-container">
        <p class="eyebrow">Capabilities</p>
        <h2 class="mt-2 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl">
          Tech Stack
        </h2>

        <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="group in profile?.techGroups"
            :key="group.name"
            class="card-tonal bg-subtle p-6"
          >
            <h3 class="text-sm font-semibold text-ink">
              {{ group.name }}
            </h3>
            <p v-if="group.description" class="mt-1.5 text-xs leading-relaxed text-muted">
              {{ group.description }}
            </p>
            <div class="mt-4 flex flex-wrap gap-1.5">
              <span
                v-for="item in group.items"
                :key="item"
                class="rounded-md border border-border bg-canvas px-2 py-1 font-mono text-[11px] text-secondary"
              >
                {{ item }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. Featured Projects -->
    <section id="projects-preview" class="border-b border-border bg-subtle py-20 md:py-24">
      <div class="editorial-container">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="eyebrow">Selected Work</p>
            <h2 class="mt-2 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl">
              Featured Projects
            </h2>
          </div>
          <NuxtLink to="/projects" class="btn-secondary shrink-0">
            View All Projects ({{ projectCount || 0 }})
            <Icon name="lucide:arrow-right" class="h-4 w-4" />
          </NuxtLink>
        </div>

        <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <NuxtLink
            v-for="project in featuredProjects"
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
                <Icon
                  name="lucide:arrow-up-right"
                  class="h-4 w-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                />
              </div>
              <h3 class="mt-2 text-base font-semibold tracking-[-0.015em] text-ink">
                {{ project.title }}
              </h3>
              <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-secondary">
                {{ project.subtitle }}
              </p>
              <div class="mt-auto flex flex-wrap gap-1 pt-4">
                <span
                  v-for="tech in project.techStack.slice(0, 2)"
                  :key="tech"
                  class="pill-tag"
                >
                  {{ tech }}
                </span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- 8. Links & Profiles -->
    <section id="links" class="bg-canvas py-20 md:py-24">
      <div class="editorial-container">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="eyebrow">Profiles</p>
            <h2 class="mt-2 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl">
              Links & References
            </h2>
          </div>

          <button
            v-if="profile?.email"
            type="button"
            class="btn-primary font-mono text-xs"
            @click="copy(profile.email, 'Email address')"
          >
            <Icon name="lucide:mail" class="h-4 w-4" />
            {{ profile.email }}
            <Icon name="lucide:copy" class="h-3.5 w-3.5 opacity-80" />
          </button>
        </div>

        <div class="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <a
            v-for="link in profile?.socialLinks"
            :key="link.url"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
            class="group card-tonal card-tonal-hover flex flex-col justify-between p-4"
          >
            <div class="flex items-center justify-between text-secondary">
              <Icon :name="socialIcon(link.label)" class="h-4 w-4" />
              <Icon
                name="lucide:arrow-up-right"
                class="h-3.5 w-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
              />
            </div>
            <div class="mt-4">
              <p class="text-sm font-semibold text-ink">{{ link.label }}</p>
              <p class="mt-0.5 truncate font-mono text-[11px] text-muted">
                {{ link.handle }}
              </p>
            </div>
          </a>
        </div>
      </div>
    </section>
  </div>
</template>
