<script setup lang="ts">
const { toast } = useToast()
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
        v-if="toast"
        role="status"
        aria-live="polite"
        class="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-action/10 px-4 py-2 text-xs font-medium text-white shadow-lifted"
        :class="toast.tone === 'error' ? 'bg-secondary' : 'bg-action'"
      >
        <span class="inline-flex items-center gap-2">
          <Icon
            :name="toast.tone === 'error' ? 'lucide:alert-circle' : 'lucide:check'"
            class="h-3.5 w-3.5"
          />
          {{ toast.text }}
        </span>
      </div>
    </Transition>
  </Teleport>
</template>
