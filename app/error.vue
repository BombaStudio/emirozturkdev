<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const isNotFound = computed(() => (props.error.statusCode || 404) === 404)
const heading = computed(() => (isNotFound.value ? 'Page not found' : 'Something went wrong'))
const description = computed(() =>
  isNotFound.value
    ? 'This link may have been removed or moved. You can continue from the home page or browse the project catalog.'
    : 'An unexpected error occurred while loading this page. Please try returning home or browsing projects.',
)

const handleClear = () => clearError({ redirect: '/' })
</script>

<template>
  <NuxtLayout>
    <section class="editorial-container flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p class="eyebrow">Error {{ error.statusCode || 404 }}</p>
      <h1 class="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
        {{ heading }}
      </h1>
      <p class="mt-3 max-w-md text-sm leading-relaxed text-secondary">
        {{ description }}
      </p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" class="btn-primary" @click="handleClear">
          Back to Home
        </button>
        <NuxtLink to="/projects" class="btn-secondary">
          Browse Projects
        </NuxtLink>
      </div>
    </section>
  </NuxtLayout>
</template>
