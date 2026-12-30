<script setup lang="ts">
const props = defineProps<{
  title: string
  category?: string
  coverImage?: string
  monogram?: string
  large?: boolean
}>()

const imageFailed = ref(false)

watch(
  () => props.coverImage,
  () => {
    imageFailed.value = false
  },
)

const displayMonogram = computed(() => {
  if (props.monogram) return props.monogram.toUpperCase()
  const words = props.title
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length >= 2) return `${words[0]![0]}${words[1]![0]}`.toUpperCase()
  return (words[0] || 'P').slice(0, 2).toUpperCase()
})

const categoryIcon = computed(() =>
  (props.category && CATEGORY_ICON_MAP[props.category]) || 'lucide:layers',
)
</script>

<template>
  <div
    class="relative overflow-hidden border-b border-border bg-subtle"
    :class="large ? 'aspect-[16/9] rounded-2xl border' : 'aspect-[16/10]'"
  >
    <img
      v-if="coverImage && !imageFailed"
      :src="coverImage"
      :alt="title"
      loading="lazy"
      decoding="async"
      class="h-full w-full object-cover transition-transform duration-300 ease-apple group-hover:scale-[1.02]"
      @error="imageFailed = true"
    >
    <div
      v-else
      class="flex h-full w-full flex-col justify-between bg-gradient-to-br from-surface via-subtle to-canvas p-5"
    >
      <div class="flex items-center justify-between">
        <span class="inline-flex h-8 w-8 items-center justify-center rounded-control border border-border bg-canvas text-secondary">
          <Icon :name="categoryIcon" class="h-4 w-4" />
        </span>
        <span class="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
          {{ category || 'Project' }}
        </span>
      </div>

      <div class="flex items-end justify-between">
        <span
          class="select-none font-sans font-bold tracking-[-0.04em] text-ink/80"
          :class="large ? 'text-6xl md:text-7xl' : 'text-4xl'"
        >
          {{ displayMonogram }}
        </span>
        <span class="h-1.5 w-10 rounded-full bg-border-strong/70" />
      </div>
    </div>
  </div>
</template>
