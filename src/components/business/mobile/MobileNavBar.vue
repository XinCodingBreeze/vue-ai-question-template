<script setup lang="ts">
/**
 * 移动端顶部导航栏 - H5 端专属组件
 *
 * 【渲染位置】
 *   仅在 AppLayout 的 H5 布局（v-else）中渲染，固定在页面顶部。
 *
 * 【布局结构】
 *   ┌─────────┬────────────────────┬─────────┐
 *   │ 对话列表 │     派果智答        │ 新建对话 │
 *   └─────────┴────────────────────┴─────────┘
 *
 * 【功能】
 *   - 左侧按钮：打开 MobileConversationDrawer（Vant Popup 左侧滑出对话列表）
 *   - 中间区域：显示"派果智答"品牌名称
 *   - 右侧按钮：新建空白对话
 *
 * 【对比 PC 端】
 *   PC 端通过 ExpertSidebar 将对话列表常驻在右侧 280px 侧边栏
 *   H5 端通过本组件提供入口，实际内容以弹出面板形式按需展现，节省屏幕空间
 *
 * 【使用的 UI 组件库】
 *   Element Plus：el-icon（图标统一使用 Element Plus，双端共享）
 *   Vant：通过子组件 MobileConversationDrawer 间接使用
 */
import { ref } from 'vue'
import { useConversation } from '@/hooks/useConversation'
import MobileConversationDrawer from '@/components/business/mobile/MobileConversationDrawer.vue'

defineOptions({ name: 'MobileNavBar' })

const { handleNewChat } = useConversation()

const showDrawer = ref(false)
</script>

<template>
  <div class="flex items-center justify-between px-4 py-3 bg-white shadow-sm shrink-0">
    <!-- 左侧：对话列表按钮 -->
    <div
      class="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
      @click="showDrawer = true"
    >
      <el-icon :size="22"><ChatDotSquare /></el-icon>
    </div>

    <!-- 中间：品牌名称 -->
    <div class="flex items-center min-h-[44px] px-3">
      <span class="text-sm font-semibold text-[var(--color-text-primary)]">
        派果智答
      </span>
    </div>

    <!-- 右侧：新建对话 -->
    <div
      class="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
      @click="handleNewChat"
    >
      <el-icon :size="22"><Plus /></el-icon>
    </div>
  </div>

  <!-- 对话列表抽屉 -->
  <MobileConversationDrawer v-model:show="showDrawer" />
</template>
