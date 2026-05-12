/**
 * ============================================================================
 *  派果智答 - 应用入口文件
 * ============================================================================
 *
 * 【整体应用流程概览】
 *
 *  main.ts → App.vue → Router → ChatPage.vue → AppLayout.vue
 *                                                   ├── PC:  ExpertSidebar + [WelcomeView / ChatView] + ChatInput
 *                                                   └── H5:  MobileNavBar  + [WelcomeView / ChatView] + ChatInput
 *
 * 【启动流程】
 *  1. 引入依赖：Vue、Pinia（状态管理）、Vue Router（路由）
 *  2. 引入 UI 组件库样式：Vant（H5端）的按需样式，Element Plus（PC端）通过 unplugin 自动引入
 *  3. 引入全局样式 index.css（包含 Tailwind CSS、CSS变量、Markdown样式、动画）
 *  4. 注册 Element Plus 全局图标组件
 *  5. 安装插件（Pinia、Router），挂载到 #app
 *
 * 【双端适配策略 - 一套代码，两套UI】
 *
 *  本项目采用「同一路由 + 布局层切换」的方案，而非路由层面的 PC/H5 分离。
 *  核心判断逻辑在 useDevice() hook 中，通过 CSS Media Query (max-width: 768px)
 *  实时监听屏幕宽度，响应式地返回 isMobile 状态。
 *
 *  区分机制分为三个层级：
 *
 *  第一层 - 布局层（AppLayout.vue）
 *    ├── PC  → 水平布局：左侧主内容区(flex-1) + 右侧 ExpertSidebar(280px)
 *    └── H5  → 垂直布局：顶部 MobileNavBar + 下方主内容区
 *    通过 v-if="!isMobile" / v-else 整体切换两套布局结构
 *
 *  第二层 - 组件层（独占组件）
 *    ├── PC 专属组件  → src/components/business/pc/
 *    │   └── ExpertSidebar.vue      （右侧固定侧边栏：Logo + 对话列表 + 下拉菜单）
 *    └── H5 专属组件  → src/components/business/mobile/
 *        ├── MobileNavBar.vue        （顶部导航栏：抽屉入口 + 品牌名称 + 新建对话）
 *        └── MobileConversationDrawer.vue（Vant Popup：左侧滑出对话列表 + SwipeCell 左滑操作）
 *
 *  第三层 - 响应式样式（共享组件内）
 *    WelcomeView / ChatView / ChatInput / MessageItem 等共享组件不区分端，
 *    而是使用 Tailwind CSS 的 md: 响应式前缀做自适应：
 *    - 例：class="w-[100px] md:w-[150px]"  → H5下100px，PC下150px
 *    - 例：class="grid-cols-1 md:grid-cols-2" → H5单列，PC双列
 *    - 例：class="p-4 md:p-6"              → H5小间距，PC大间距
 *    - 例：class="hidden md:inline"         → H5隐藏，PC显示
 *
 *  第四层 - 反馈层（useNotification hook）
 *    同一操作（提示、确认、输入）在不同端使用不同 UI 组件：
 *    ├── PC  → Element Plus 的 ElMessage / ElMessageBox
 *    └── H5  → Vant 的 showToast / showDialog
 *
 * 【H5 适配方案 - postcss-px-to-viewport】
 *  postcss.config.ts 配置了 postcss-px-to-viewport-8-plugin：
 *  - 以 375px 视口宽度为基准，自动将业务代码和 Vant 组件的 px 转为 vw
 *  - 通过 selectorBlackList + exclude 排除 Element Plus 组件
 *  - Tailwind CSS 的工具类使用 rem 单位（通过 --spacing CSS变量），不受 px-to-vw 转换影响
 *
 * ============================================================================
 */

import { createApp } from 'vue'
import pinia from '@/stores'
import router from '@/router'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// Vant 组件按需样式引入（H5端使用）
// Element Plus 通过 unplugin-vue-components + ElementPlusResolver 实现自动按需引入，无需手动导入
import 'vant/es/toast/style'
import 'vant/es/dialog/style'
import 'vant/es/popup/style'
import 'vant/es/swipe-cell/style'
import 'vant/es/button/style'
import 'vant/es/empty/style'

// Element Plus JS API 调用的组件需要手动导入样式（unplugin 只能自动处理模板组件）
import 'element-plus/es/components/message/style/css'
import 'element-plus/es/components/message-box/style/css'

// 全局样式入口：依次引入 Tailwind CSS → CSS变量 → Markdown → 动画
import '@/assets/styles/index.css'
import App from './App.vue'

const app = createApp(App)

// 全局注册 Element Plus 图标组件（可在模板中直接使用 <Plus />, <Delete /> 等）
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(pinia) // Pinia 状态管理：chatStore、appStore
app.use(router) // Vue Router：/ → /chat（ChatPage.vue 懒加载）
app.mount('#app')
