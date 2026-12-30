export type ToastTone = 'success' | 'error'

interface ToastState {
  text: string
  tone: ToastTone
}

let toastTimer: ReturnType<typeof setTimeout> | null = null

export const useToast = () => {
  const toast = useState<ToastState | null>('toast-state', () => null)

  function show(text: string, tone: ToastTone = 'success', duration = 2200) {
    toast.value = { text, tone }
    if (!import.meta.client) return
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toast.value = null
      toastTimer = null
    }, duration)
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      show(`${label} copied`, 'success')
    }
    catch {
      show(`Could not copy ${label.toLowerCase()}`, 'error')
    }
  }

  return { toast, show, copy }
}
