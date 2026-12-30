<script setup lang="ts">
const appConfig = useAppConfig()
const currentYear = useState('current-year', () => new Date().getFullYear())
</script>

<template>
  <footer class="border-t border-border bg-subtle py-12">
    <div class="editorial-container flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p class="text-sm font-semibold tracking-[-0.02em] text-ink">
          {{ appConfig.site.name }}
        </p>
        <p class="mt-1 text-xs text-muted">
          © {{ currentYear }} {{ appConfig.site.name }} · {{ appConfig.site.location }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-secondary">
        <NuxtLink
          v-for="item in appConfig.navigation"
          :key="item.to"
          :to="item.to"
          class="hover:text-ink"
        >
          {{ item.label }}
        </NuxtLink>
        <NuxtLink
          to="/academic/applied-nano-md-simulations"
          class="hover:text-ink"
        >
          Academic Work
        </NuxtLink>
      </div>
    </div>
  </footer>
</template>
