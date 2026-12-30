<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

const handleClear = () => clearError({ redirect: '/' })
</script>

<template>
  <NuxtLayout>
    <section class="editorial-container flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p class="eyebrow">Hata {{ error.statusCode || 404 }}</p>
      <h1 class="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
        Aradığınız sayfa bulunamadı
      </h1>
      <p class="mt-3 max-w-md text-sm leading-relaxed text-secondary">
        Bağlantı kaldırılmış veya taşınmış olabilir. Ana sayfadan ya da proje kataloğundan devam edebilirsiniz.
      </p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" class="btn-primary" @click="handleClear">
          Ana Sayfaya Dön
        </button>
        <NuxtLink to="/projects" class="btn-secondary">
          Projeleri İncele
        </NuxtLink>
      </div>
    </section>
  </NuxtLayout>
</template>
