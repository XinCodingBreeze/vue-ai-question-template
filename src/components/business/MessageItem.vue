<script setup lang="ts">
  import MarkdownRenderer from '@/components/common/MarkdownRenderer.vue'
  import LoadingDots from '@/components/common/LoadingDots.vue'
  import AgentThought from '@/components/business/AgentThought.vue'
  import type { IMessage } from '@/types/chat'

  defineOptions({ name: 'MessageItem' })

  const props = defineProps<{
    message: IMessage
  }>()

  function handleToggleThought(id: string) {
    const thought = props.message.agentThoughts?.find((t) => t.id === id)
    if (thought) {
      thought.expanded = !thought.expanded
    }
  }
</script>

<template>
  <div class="flex mb-6 animate-fade-in" :class="message.role === 'user' ? 'flex-row-reverse' : ''">
    <!-- 头像 -->
    <div
      class="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-white"
      :class="message.role === 'user' ? 'ml-3' : 'mr-3'"
    >
      <img
        v-if="message.role === 'user'"
        src="@/assets/images/profile.png"
        alt="用户"
        class="w-full h-full object-cover"
      />
      <img
        v-else
        src="@/assets/images/robot-avatar.png"
        alt="AI"
        class="w-full h-full object-cover"
      />
    </div>

    <!-- 消息内容 -->
    <div
      class="max-w-[85%] md:max-w-[60%] py-3 px-4 shadow-sm"
      :class="
        message.role === 'user'
          ? 'bg-[var(--color-primary)] text-white rounded-xl rounded-br-none'
          : 'bg-white text-[var(--color-text-primary)] rounded-xl rounded-bl-none'
      "
    >
      <!-- Agent 思考步骤 -->
      <div v-if="message.agentThoughts && message.agentThoughts.length > 0" class="mb-3">
        <AgentThought
          v-for="thought in message.agentThoughts"
          :key="thought.id"
          :thought="thought"
          @toggle-expand="handleToggleThought"
        />
        <!-- 正在思考状态 -->
        <div v-if="message.isLoading" class="flex items-center gap-1.5 py-2 px-3">
          <el-icon class="is-loading" color="#409eff">
            <Loading />
          </el-icon>
          <span class="text-sm text-[var(--color-text-regular)]">深度思考...</span>
        </div>
      </div>

      <!-- 消息中的图片 -->
      <div
        v-if="message.images && message.images.length > 0"
        class="grid gap-2 mb-3"
        :class="message.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'"
      >
        <div
          v-for="(img, idx) in message.images"
          :key="idx"
          class="overflow-hidden rounded-lg shadow-md shrink-0"
          :class="
            message.images.length === 1 ? 'w-[140px] aspect-[4/3]' : 'w-[110px] aspect-square'
          "
        >
          <el-image
            :src="img.url"
            :preview-src-list="message.images.map((i) => i.url)"
            :initial-index="idx"
            fit="cover"
            hide-on-click-modal
            class="w-full h-full cursor-pointer"
          />
        </div>
      </div>

      <!-- 消息文本 -->
      <MarkdownRenderer v-if="message.role === 'assistant'" :content="message.content" />
      <div v-else class="text-sm leading-relaxed break-words">{{ message.content }}</div>

      <!-- 加载动画（无思考步骤时） -->
      <LoadingDots
        v-if="message.isLoading && (!message.agentThoughts || message.agentThoughts.length === 0)"
      />
    </div>
  </div>
</template>
