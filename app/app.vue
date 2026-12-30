<script setup lang="ts">
const config = useRuntimeConfig()
const route = useRoute()

const canonicalUrl = computed(() => `${normalizeSiteUrl(config.public.siteUrl)}${route.path === '/' ? '/' : route.path.replace(/\/+$/, '')}`)

useHead({
  link: [{ rel: 'canonical', href: () => canonicalUrl.value }],
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ToastNotice />
</template>
