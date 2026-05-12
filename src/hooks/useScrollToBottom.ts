import { type Ref, nextTick, watch, type WatchSource } from 'vue'

export function useScrollToBottom(container: Ref<HTMLElement | null>) {
  function scrollToBottom(smooth = false) {
    nextTick(() => {
      if (container.value) {
        container.value.scrollTo({
          top: container.value.scrollHeight,
          behavior: smooth ? 'smooth' : 'auto',
        })
      }
    })
  }

  function watchAndScroll(source: WatchSource) {
    watch(
      source,
      () => {
        scrollToBottom()
      },
      { deep: true },
    )
  }

  return {
    scrollToBottom,
    watchAndScroll,
  }
}
