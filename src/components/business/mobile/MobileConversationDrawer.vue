<script setup lang="ts">
/**
 * 移动端对话列表抽屉 - H5 端专属组件
 *
 * 使用 Vant 的 Popup 从左侧滑出，展示历史对话列表。
 * 每条对话支持 SwipeCell 左滑操作（重命名/删除），符合移动端交互习惯。
 * PC 端对应的功能由 ExpertSidebar 中的对话列表实现（hover 出现 el-dropdown）。
 */
import { onMounted, ref, watch } from 'vue'
import { useChatStore } from '@/stores/modules/chat'
import { useConversation } from '@/hooks/useConversation'
import type { IConversation } from '@/types/chat'
import { useScroll } from '@vueuse/core'

defineOptions({ name: 'MobileConversationDrawer' })

const show = defineModel<boolean>('show', { default: false })

const chatStore = useChatStore()
const { loadConversations, loadMoreConversations, loadMessages, handleRename, handleDelete, handleNewChat } =
  useConversation()

const scrollRef = ref<HTMLElement>()
const { arrivedState } = useScroll(scrollRef)

// 滚动到底部时加载更多
watch(() => arrivedState.bottom, (isBottom) => {
  if (isBottom) {
    loadMoreConversations()
  }
})

onMounted(() => {
  loadConversations()
})

function handleHistoryClick(item: IConversation) {
  loadMessages(item.conversationId)
  show.value = false
}

function handleNew() {
  handleNewChat()
  show.value = false
}
</script>

<template>
  <van-popup v-model:show="show" position="left" :style="{ width: '80%', height: '100%' }">
    <div class="flex flex-col h-full bg-white">
      <!-- 头部 -->
      <div class="flex items-center gap-2 p-4 border-b border-[var(--color-border-light)]">
        <img src="@/assets/images/Dialogue.png" alt="" class="h-3.5" />
        <span class="flex-1 text-base font-semibold text-[var(--color-text-primary)]">对话列表</span>
        <img src="@/assets/images/AddDialogue.png" alt="新建对话"
          class="h-6 cursor-pointer transition-transform hover:scale-110" @click="handleNew" />
      </div>

      <!-- 列表 -->
      <div class="flex-1 overflow-y-auto p-3" ref="scrollRef">
        <template v-if="chatStore.conversationList.length > 0">
          <van-swipe-cell v-for="item in chatStore.conversationList" :key="item.id">
            <div class="p-3 mb-2 rounded-lg cursor-pointer min-h-[44px] flex items-center transition-colors" :class="chatStore.currentConversationId === item.id
              ? 'bg-[var(--color-primary-light)]'
              : 'bg-[var(--color-bg-light)] active:bg-gray-200'
              " @click="handleHistoryClick(item)">
              <span class="text-sm text-[var(--color-text-regular)] truncate">
                {{ item.title }}
              </span>
            </div>
            <template #right>
              <div class="flex h-full">
                <van-button type="primary" class="h-full" @click="handleRename(item.conversationId)">
                  重命名
                </van-button>
                <van-button type="danger" class="h-full" @click="handleDelete(item.conversationId)">
                  删除
                </van-button>
              </div>
            </template>
          </van-swipe-cell>
          <!-- 加载状态 / 没有更多 -->
          <div v-if="chatStore.isLoadingConversations"
            class="text-center py-2 text-xs text-[var(--color-text-secondary)]">加载中...
          </div>
          <div v-else-if="!chatStore.hasMoreConversations"
            class="text-center py-2 text-xs text-[var(--color-text-placeholder)]">
            没有更多了</div>
        </template>
        <van-empty v-else description="暂无对话记录" />
      </div>
    </div>
  </van-popup>
</template>
