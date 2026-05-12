/**
 * 路由配置
 *
 * 本应用为单页面应用，仅有一个核心路由 /chat
 * 所有双端逻辑在 ChatPage 内部通过组件层级实现，不在路由层面区分 PC/H5
 *
 * 路由表：
 *   /      → 重定向到 /chat
 *   /chat  → ChatPage.vue（懒加载，包含欢迎页 + 对话页 + 输入区）
 */
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/chat',
    },
    {
      path: '/chat',
      name: 'Chat',
      component: () => import('@/views/ChatPage.vue'),
      meta: { title: '派果智答' },
    },
  ],
})

// 全局前置守卫：设置页面标题
router.beforeEach((to) => {
  const title = (to.meta.title as string) || import.meta.env.VITE_APP_TITLE || '派果智答'
  document.title = title
})

export default router
