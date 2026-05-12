<script setup lang="ts">
import { formatToolInput } from '@/utils/formatters'
import type { IAgentThought } from '@/types/chat'

defineOptions({ name: 'AgentThought' })

const props = defineProps<{
  thought: IAgentThought
}>()

const emit = defineEmits<{
  'toggle-expand': [id: string]
}>()

function handleToggle() {
  emit('toggle-expand', props.thought.id)
}
</script>

<template>
  <div class="mb-2">
    <!-- 工具使用状态 -->
    <div
      v-if="thought.tool"
      class="flex items-center gap-1.5 py-2 px-3 cursor-pointer rounded transition-colors hover:bg-blue-50/50"
      @click="handleToggle"
    >
      <el-icon color="#409eff"><CircleCheck /></el-icon>
      <span class="text-sm text-[var(--color-text-regular)] flex-1 truncate">
        已经使用 {{ thought.tool || '工具' }}
      </span>
      <el-icon class="ml-auto text-[var(--color-text-secondary)]">
        <component :is="thought.expanded ? 'ArrowUp' : 'ArrowRight'" />
      </el-icon>
    </div>

    <!-- 展开详情 -->
    <div
      v-if="thought.expanded"
      class="mt-2 p-3 bg-[var(--color-bg-light)] rounded text-[13px] leading-relaxed text-[var(--color-text-regular)]"
    >
      <div v-if="thought.thought" class="mb-2 break-words">
        {{ thought.thought }}
      </div>
      <div v-if="thought.toolInput" class="mb-2">
        <strong class="block mb-1 text-[var(--color-text-primary)] font-semibold">工具参数：</strong>
        <pre class="mt-1 p-2 bg-white rounded text-xs font-mono text-[var(--color-text-primary)] max-h-[200px] overflow-auto whitespace-pre-wrap break-words">{{ formatToolInput(thought.toolInput) }}</pre>
      </div>
      <div v-if="thought.observation" class="break-words">
        <strong class="block mb-1 text-[var(--color-text-primary)] font-semibold">观察结果：</strong>
        {{ thought.observation }}
      </div>
    </div>
  </div>
</template>
