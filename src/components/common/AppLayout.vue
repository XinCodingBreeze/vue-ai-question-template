<script setup lang="ts">
  /**
   * 应用布局组件 - 双端布局切换的枢纽
   *
   * 这是整个双端区分架构的「第一层 - 布局层」，通过 v-if/v-else 完整切换两套布局结构：
   *
   * PC 布局（屏幕宽度 > 768px）：
   *   ┌──────────────────────────────────────┬──────────┐
   *   │           主内容区 (flex-1)           │ Sidebar  │
   *   │   ┌─────────────────────────────┐    │ (280px)  │
   *   │   │  <slot /> (页面内容)         │    │ Logo     │
   *   │   │  WelcomeView / ChatView     │    │ 对话列表 │
   *   │   │  ChatInput                  │    │          │
   *   │   └─────────────────────────────┘    │          │
   *   │            padding: 40px             │          │
   *   └──────────────────────────────────────┴──────────┘
   *
   * H5 布局（屏幕宽度 ≤ 768px）：
   *   ┌──────────────────────┐
   *   │   MobileNavBar       │  ← 顶部导航栏（对话列表入口 + 品牌名称 + 新建对话）
   *   ├──────────────────────┤
   *   │                      │
   *   │   <slot /> (页面内容) │
   *   │   WelcomeView /      │
   *   │   ChatView + Input   │
   *   │     padding: 16px    │
   *   │                      │
   *   └──────────────────────┘
   *   注：H5 的对话列表(MobileConversationDrawer)从 MobileNavBar 内部触发，
   *       以 Popup 弹层形式展现
   *
   * 关键设计决策：
   *   - PC 端对话列表作为常驻侧边栏，信息密度高
   *   - H5 端通过弹出面板按需展示，节省屏幕空间
   *   - 主内容区 <slot /> 在两端复用完全相同的 ChatPage 内容
   */
  import { useDevice } from '@/hooks/useDevice'
  import ExpertSidebar from '@/components/business/pc/ExpertSidebar.vue'
  import MobileNavBar from '@/components/business/mobile/MobileNavBar.vue'

  defineOptions({ name: 'AppLayout' })

  const { isMobile } = useDevice()
</script>

<template>
  <!-- PC 布局：水平排列，左主右侧 -->
  <div class="flex h-screen" style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%)">
    <main class="flex-1 flex flex-col overflow-hidden p-10">
      <slot />
    </main>
    <ExpertSidebar />
  </div>

  <!-- H5 布局：垂直排列，上导航下内容 -->
  <div
    v-if="false"
    class="flex flex-col h-screen"
    style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%)"
  >
    <MobileNavBar />
    <main class="flex-1 flex flex-col overflow-hidden p-4">
      <slot />
    </main>
  </div>
</template>
