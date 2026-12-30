<template>
  <div class="min-h-screen flex flex-col bg-canvas text-ink">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-control focus:bg-action focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
    >
      Skip to content
    </a>
    <SiteHeader />
    <main id="main" class="flex-1 pt-16">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
