import { ref, onMounted, onBeforeUnmount } from 'vue'

export function useSoftKeyboard() {
  const keyboardHeight = ref(0)
  const isKeyboardVisible = ref(false)

  function handleViewportResize() {
    if (!window.visualViewport) return

    const viewportHeight = window.visualViewport.height
    const windowHeight = window.innerHeight
    const diff = windowHeight - viewportHeight

    if (diff > windowHeight * 0.25) {
      keyboardHeight.value = diff
      isKeyboardVisible.value = true
    } else {
      keyboardHeight.value = 0
      isKeyboardVisible.value = false
    }
  }

  onMounted(() => {
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportResize)
    }
  })

  onBeforeUnmount(() => {
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', handleViewportResize)
    }
  })

  return {
    keyboardHeight,
    isKeyboardVisible,
  }
}
