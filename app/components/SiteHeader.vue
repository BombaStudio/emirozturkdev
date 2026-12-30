<script setup lang="ts">
const appConfig = useAppConfig()
const route = useRoute()

const scrolled = ref(false)
const mobileOpen = ref(false)

let ticking = false
function updateScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    scrolled.value = window.scrollY > 10
    ticking = false
  })
}

onMounted(() => {
  scrolled.value = window.scrollY > 10
  window.addEventListener('scroll', updateScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateScroll)
})

watch(
  () => route.path,
  () => {
    mobileOpen.value = false
  },
)

function isActive(to: string) {
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(`${to}/`)
}
</script>

<template>
  <header
    class="site-header fixed inset-x-0 top-0 z-40 h-16"
    :data-scrolled="scrolled ? 'true' : 'false'"
  >
    <div class="editorial-container flex h-full items-center justify-between">
      <NuxtLink
        to="/"
        class="text-[15px] font-semibold tracking-[-0.02em] text-ink pressable hover:text-action-hover"
      >
        {{ appConfig.site.name }}
      </NuxtLink>

      <!-- Desktop Navigation -->
      <nav aria-label="Main navigation" class="hidden md:flex items-center gap-1">
        <NuxtLink
          v-for="item in appConfig.navigation"
          :key="item.to"
          :to="item.to"
          class="rounded-full px-3.5 py-1.5 text-sm font-medium pressable"
          :class="
            isActive(item.to)
              ? 'bg-action text-white'
              : 'text-secondary hover:bg-surface hover:text-ink'
          "
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <!-- Mobile Menu Trigger -->
      <button
        type="button"
        class="inline-flex md:hidden items-center justify-center rounded-control border border-border bg-canvas p-2 text-ink pressable hover:bg-surface"
        :aria-expanded="mobileOpen"
        aria-label="Open menu"
        @click="mobileOpen = true"
      >
        <Icon name="lucide:menu" class="h-5 w-5" />
      </button>
    </div>

    <!-- Mobile Slide-Over Menu -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="mobileOpen"
          class="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[2px] md:hidden"
          @click="mobileOpen = false"
        />
      </Transition>
      <Transition
        enter-active-class="transition duration-200 ease-apple-out"
        enter-from-class="translate-x-full"
        enter-to-class="translate-x-0"
        leave-active-class="transition duration-200 ease-apple"
        leave-from-class="translate-x-0"
        leave-to-class="translate-x-full"
      >
        <aside
          v-if="mobileOpen"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          class="fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col border-l border-border bg-canvas p-6 shadow-lifted md:hidden"
        >
          <div class="flex items-center justify-between border-b border-border pb-4">
            <span class="text-sm font-semibold tracking-[-0.02em] text-ink">
              {{ appConfig.site.name }}
            </span>
            <button
              type="button"
              class="rounded-control border border-border p-1.5 text-secondary pressable hover:bg-surface hover:text-ink"
              aria-label="Close menu"
              @click="mobileOpen = false"
            >
              <Icon name="lucide:x" class="h-4 w-4" />
            </button>
          </div>

          <nav class="mt-6 flex flex-col gap-1.5" aria-label="Mobile menu links">
            <NuxtLink
              v-for="item in appConfig.navigation"
              :key="item.to"
              :to="item.to"
              class="flex items-center justify-between rounded-control px-3.5 py-2.5 text-sm font-medium pressable"
              :class="
                isActive(item.to)
                  ? 'bg-action text-white'
                  : 'text-secondary hover:bg-surface hover:text-ink'
              "
            >
              <span>{{ item.label }}</span>
              <Icon name="lucide:arrow-right" class="h-4 w-4 opacity-70" />
            </NuxtLink>
          </nav>

          <div class="mt-auto border-t border-border pt-4">
            <p class="eyebrow">Location</p>
            <p class="mt-1 text-sm text-secondary">{{ appConfig.site.location }}</p>
          </div>
        </aside>
      </Transition>
    </Teleport>
  </header>
</template>
