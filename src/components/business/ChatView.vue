<script setup lang="ts">
import { ref, watch } from 'vue'
import MessageItem from '@/components/business/MessageItem.vue'
import { useChatStore } from '@/stores/modules/chat'
import { useScrollToBottom } from '@/hooks/useScrollToBottom'

defineOptions({ name: 'ChatView' })

const chatStore = useChatStore()
const messagesContainer = ref<HTMLElement | null>(null)
const { scrollToBottom, watchAndScroll } = useScrollToBottom(messagesContainer)

watchAndScroll(() => chatStore.messageList)

watch(
  () => chatStore.showChatView,
  (val) => {
    if (val) scrollToBottom()
  },
)
</script>

<template>
  <div class="flex flex-col flex-1 overflow-hidden">
    <div ref="messagesContainer" class="flex-1 overflow-y-auto py-5">
      <MessageItem
        v-for="message in chatStore.messageList"
        :key="message.id"
        :message="message"
      />
    </div>
  </div>
</template>
