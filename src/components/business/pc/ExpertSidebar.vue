<script setup lang="ts">
/**
 * 侧边栏组件 - PC 端专属组件
 *
 * 【渲染位置】
 *   仅在 AppLayout 的 PC 布局（v-if="!isMobile"）中渲染，作为右侧 280px 固定侧边栏。
 *
 * 【功能】
 *   1. Logo 展示（派果智答品牌标识）
 *   2. 对话列表管理（历史对话浏览、续接、重命名、删除）
 *      - 点击对话条目 → 加载该对话的历史消息
 *      - hover 出现更多操作按钮（el-dropdown：重命名 / 删除）
 *
 * 【使用的 UI 组件库】
 *   Element Plus：el-dropdown、el-icon、el-empty
 */
import { onMounted, ref, watch } from 'vue'
import { useChatStore } from '@/stores/modules/chat'
import { useConversation } from '@/hooks/useConversation'
import { useNotification } from '@/hooks/useNotification'
import type { IConversation } from '@/types/chat'
import { useScroll } from '@vueuse/core'

defineOptions({ name: 'ExpertSidebar' })

const chatStore = useChatStore()
const { loadConversations, loadMoreConversations, loadMessages, handleRename, handleDelete, handleNewChat } =
  useConversation()
const { showSuccess } = useNotification()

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
}

function handleCommand(command: string, item: IConversation) {
  if (command === 'edit') {
    handleRename(item.conversationId)
  } else {
    handleDelete(item.conversationId)
  }
}
</script>

<template>
  <div class="w-[280px] bg-white p-6 shadow-[-2px_0_8px_rgba(0,0,0,0.06)] flex flex-col">
    <!-- Logo -->
    <h3 class="mb-6 text-center">
      <img src="@/assets/images/PaiGuoZhiDa.png" alt="派果智答" class="h-[30px] inline" />
    </h3>

    <!-- 对话列表 -->
    <div class="flex-1 flex flex-col min-h-0 overflow-hidden">
      <div class="flex items-center gap-2 mb-4 pb-3 border-b border-[var(--color-border-light)] shrink-0">
        <img src="@/assets/images/Dialogue.png" alt="" class="h-3.5" />
        <span class="flex-1 text-sm text-[var(--color-text-regular)] font-semibold">对话列表</span>
        <img src="@/assets/images/AddDialogue.png" alt="新建对话"
          class="h-6 cursor-pointer transition-transform hover:scale-110" @click="handleNewChat" />
      </div>

      <div class="flex-1 overflow-y-auto min-h-0" ref="scrollRef">
        <template v-if="chatStore.conversationList.length > 0">
          <div v-for="item in chatStore.conversationList" :key="item.id"
            class="flex justify-between items-center p-2.5 mb-2 rounded-md cursor-pointer transition-all group" :class="chatStore.currentConversationId === item.id
              ? 'bg-[var(--color-bg-light)]'
              : 'hover:bg-[var(--color-bg-light)]'
              " @click="handleHistoryClick(item)">
            <div class="flex-1 min-w-0 mr-2">
              <span class="text-[13px] text-[var(--color-text-regular)] block truncate">
                {{ item.title }}
              </span>
            </div>
            <div class="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" @click.stop>
              <el-dropdown trigger="click" @command="(cmd: string) => handleCommand(cmd, item)">
                <span
                  class="cursor-pointer text-[var(--color-text-secondary)] text-lg p-1 flex items-center hover:text-[var(--color-primary)]">
                  <el-icon>
                    <MoreFilled />
                  </el-icon>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit">
                      <img src="@/assets/images/RenameIcon.png" alt="" class="h-3 mr-1 inline" />
                      重命名
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" style="color: var(--color-danger)">
                      <img src="@/assets/images/DelIcom.png" alt="" class="h-3 mr-1 inline" />
                      删除
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
          <!-- 加载状态 / 没有更多 -->
          <div v-if="chatStore.isLoadingConversations"
            class="text-center py-2 text-xs text-[var(--color-text-secondary)]">加载中...
          </div>
          <div v-else-if="!chatStore.hasMoreConversations"
            class="text-center py-2 text-xs text-[var(--color-text-placeholder)]">
            没有更多了</div>
        </template>
        <el-empty v-else :image-size="100" description="暂无列表数据" />
      </div>
    </div>
  </div>
</template>
