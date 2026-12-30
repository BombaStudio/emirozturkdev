<script setup lang="ts">
const { message } = useToast()
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-apple-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-apple"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div
        v-if="message"
        role="status"
        aria-live="polite"
        class="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-action/10 bg-action px-4 py-2 text-xs font-medium text-white shadow-lifted"
      >
        <span class="inline-flex items-center gap-2">
          <Icon name="lucide:check" class="h-3.5 w-3.5" />
          {{ message }}
        </span>
      </div>
    </Transition>
  </Teleport>
</template>
