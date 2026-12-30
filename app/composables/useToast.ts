export const useToast = () => {
  const message = useState<string | null>('toast-message', () => null)
  const timer = useState<ReturnType<typeof setTimeout> | null>('toast-timer', () => null)

  function show(text: string, duration = 2200) {
    message.value = text
    if (timer.value) clearTimeout(timer.value)
    timer.value = setTimeout(() => {
      message.value = null
      timer.value = null
    }, duration)
  }

  return { message, show }
}
