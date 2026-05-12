<script setup lang="ts">
/**
 * 聊天主页面 - 应用的唯一页面
 *
 * 【页面组成】
 *   AppLayout       → 外层布局，根据设备类型切换 PC/H5 结构
 *   ├── WelcomeView → 欢迎页（showChatView=false 时显示：头像+问题指引+关于我们）
 *   ├── ChatView    → 对话页（showChatView=true 时显示：消息列表）
 *   ├── ChatInput   → 输入区（始终显示：文本框+图片上传+发送按钮）
 *   └── ImagePreview→ 图片预览弹窗（全局）
 *
 * 【页面切换逻辑】
 *   初始状态 → showChatView=false → 显示 WelcomeView
 *   用户发送消息 / 点击推荐问题 / 点击历史对话 → showChatView=true → 显示 ChatView
 *   用户点击「新建对话」→ showChatView=false → 回到 WelcomeView
 *
 * 【双端共享说明】
 *   ChatPage 本身不做任何 PC/H5 区分。
 *   WelcomeView、ChatView、ChatInput 都是共享组件，内部使用 Tailwind 的 md: 前缀做响应式适配。
 *   双端差异完全由外层 AppLayout（布局结构）和 useNotification（反馈组件）处理。
 */
import AppLayout from '@/components/common/AppLayout.vue'
import WelcomeView from '@/components/business/WelcomeView.vue'
import ChatView from '@/components/business/ChatView.vue'
import ChatInput from '@/components/business/ChatInput.vue'
import ImagePreview from '@/components/common/ImagePreview.vue'
import { useChatStore } from '@/stores/modules/chat'

defineOptions({ name: 'ChatPage' })

const chatStore = useChatStore()
</script>

<template>
  <AppLayout>
    <!-- 欢迎页 -->
    <WelcomeView v-if="!chatStore.showChatView" />

    <!-- 对话页 -->
    <template v-else>
      <ChatView />
    </template>

    <!-- 输入区域（始终显示） -->
    <ChatInput />

    <!-- 图片预览 -->
    <ImagePreview />
  </AppLayout>
</template>
