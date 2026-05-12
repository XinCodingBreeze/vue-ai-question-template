<script setup lang="ts">
  /**
   * 欢迎页组件 - 共享组件，PC/H5 共用
   *
   * 【双端共享说明】
   *   本组件不使用 v-if/v-else 区分端，而是通过 Tailwind CSS 的 md: 响应式前缀自适应。
   *
   * 【响应式类示例】
   *   机器人头像：  w-[100px] h-[100px]       → H5 下 100x100px
   *                 md:w-[150px] md:h-[150px]  → PC 下 150x150px
   *   标题字号：    text-2xl                   → H5 下 1.5rem
   *                 md:text-[32px]              → PC 下 32px
   *   内容区布局：  grid-cols-1                 → H5 单列排列（问题指引、关于我们上下排）
   *                 md:grid-cols-2              → PC 双列排列（左右并排）
   *   卡片间距：    gap-5                      → H5 间距 1.25rem
   *                 md:gap-8                    → PC 间距 2rem
   *   卡片内边距：  p-4                        → H5 内边距 1rem
   *                 md:p-6                      → PC 内边距 1.5rem
   *
   * 【md: 断点规则】
   *   md: 对应 min-width: 768px，与 useDevice hook 中 max-width: 768px 的判断对齐
   *   无前缀的类 = 移动端优先（默认样式），md: 前缀的类 = PC 端覆盖样式
   */
  import { useChatStore } from '@/stores/modules/chat'
  import { SUGGESTED_QUESTIONS } from '@/utils/constants'
  import { useChat } from '@/hooks/useChat'

  defineOptions({ name: 'WelcomeView' })

  const chatStore = useChatStore()
  const { sendMessage } = useChat()

  /** 点击推荐问题：切换到对话视图并发送该问题 */
  function handleQuestionClick(question: string) {
    chatStore.showChatView = true
    sendMessage(question)
  }
</script>

<template>
  <div class="flex flex-col h-full overflow-y-auto">
    <!-- 欢迎区域 -->
    <div class="flex items-center justify-center mb-10">
      <div class="shrink-0">
        <img
          src="@/assets/images/robot-avatar.png"
          alt="派果智答"
          class="w-[100px] h-[100px] md:w-[150px] md:h-[150px]"
        />
      </div>
      <div class="ml-4">
        <h2 class="text-2xl md:text-[32px] text-[var(--color-text-primary)] mb-2 font-semibold">
          我是派果智答
        </h2>
        <p class="text-sm md:text-base text-[var(--color-text-primary)]">
          如果您有任何果园相关的问题，欢迎随时向我提问~
        </p>
      </div>
    </div>

    <!-- 问题指引和关于我们 -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 mb-8">
      <!-- 问题指引 -->
      <div>
        <h3 class="text-lg text-[var(--color-primary)] mb-5 font-semibold">问题指引</h3>
        <div class="space-y-3">
          <div
            v-for="(question, index) in SUGGESTED_QUESTIONS"
            :key="index"
            class="flex justify-between items-center p-4 bg-[var(--color-bg-light)] rounded-lg cursor-pointer transition-all hover:bg-[var(--color-primary-light)] hover:translate-x-1 min-h-[44px]"
            @click="handleQuestionClick(question)"
          >
            <div class="flex items-center">
              <span class="w-3 h-3 rounded-full bg-[var(--color-primary)] shrink-0" />
              <span class="text-sm text-[var(--color-text-primary)] ml-2">{{ question }}</span>
            </div>
            <img src="@/assets/images/QuestionRecommendation.png" alt="" class="h-3" />
          </div>
        </div>
      </div>

      <!-- 关于我们 -->
      <div class="bg-white rounded-xl p-4 md:p-6">
        <h3 class="text-lg text-[var(--color-primary)] mb-5 font-semibold">关于我们</h3>
        <p class="text-sm leading-7 text-[var(--color-text-primary)] text-justify">
          派果智答是派得伟业公司基于大模型研发的多模态智能体，集成了病虫害识别、气象预警、数据获取与分析、物候期预测、向量知识库等工具，将数据感知转化为灌溉、施肥、植保等关键环节的智能决策，真正实现从"看天吃饭"到"知数而作"的智慧生产闭环。
        </p>
      </div>
    </div>
  </div>
</template>
