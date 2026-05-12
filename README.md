# Vue AI 智能问答模板

> 基于 Vue 3 + Dify API 的 AI 智能对话应用模板，支持 PC 端和移动端双端自适应。

[English](./README.en.md)

## 效果展示

> 截图放置于 `docs/screenshots/` 目录中

| PC 端                                              | 移动端                                                   |
| -------------------------------------------------- | -------------------------------------------------------- |
| ![PC端对话页面](./docs/screenshots/pc-chat.png)    | ![移动端对话页面](./docs/screenshots/mobile-chat.png)    |
| ![PC端欢迎页面](./docs/screenshots/pc-welcome.png) | ![移动端欢迎页面](./docs/screenshots/mobile-welcome.png) |

## 功能特性

- 🤖 **AI 流式对话** - 基于 SSE 实时流式输出 AI 回复，支持停止生成
- 💬 **对话管理** - 新建对话、历史对话列表、对话重命名、删除对话
- 🖼️ **图片上传** - 支持上传图片让 AI 识别分析
- 📱 **双端适配** - 一套代码同时支持 PC 端和移动端，响应式布局
- 🧠 **Agent 思考过程** - 展示 AI 工具调用、推理步骤等中间过程
- 🎨 **Markdown 渲染** - AI 回复内容支持 Markdown 格式渲染
- 📋 **对话分页加载** - 历史对话列表支持滚动分页加载

## 技术栈

| 类别      | 技术                                   |
| --------- | -------------------------------------- |
| 框架      | Vue 3 + TypeScript + Vite              |
| 状态管理  | Pinia                                  |
| 路由      | Vue Router 4                           |
| UI 组件库 | Element Plus (PC) + Vant (H5)          |
| CSS 方案  | Tailwind CSS 4                         |
| H5 适配   | postcss-px-to-viewport                 |
| HTTP 请求 | Axios + Fetch (SSE 流式)               |
| AI 后端   | Dify API                               |
| 代码规范  | ESLint + Prettier + Husky + Commitlint |

## 项目结构

```
src/
├── api/                          # 接口层
│   ├── modules/
│   │   └── agent.ts              # Dify 对话相关接口（对话列表/消息/删除/重命名/停止/上传）
│   ├── difyRequest.ts            # Dify API 请求封装（拦截器、错误处理）
│   └── request.ts                # 通用后端请求封装
├── assets/                       # 静态资源
│   ├── images/                   # 图片资源（头像、图标、引导图等）
│   └── styles/                   # 全局样式
│       ├── index.css             # 样式入口（引入 Tailwind + 各子样式）
│       ├── variables.css         # CSS 变量定义（主题色、间距等）
│       ├── markdown.css          # Markdown 渲染样式
│       └── transitions.css       # 过渡动画
├── components/                   # 组件层
│   ├── business/                 # 业务组件
│   │   ├── pc/
│   │   │   └── ExpertSidebar.vue # PC 端右侧边栏（Logo + 对话列表 + 操作菜单）
│   │   ├── mobile/
│   │   │   ├── MobileNavBar.vue              # H5 顶部导航栏
│   │   │   └── MobileConversationDrawer.vue  # H5 左滑对话列表抽屉
│   │   ├── ChatView.vue          # 对话消息列表视图
│   │   ├── ChatInput.vue         # 输入区域（文本框 + 图片上传 + 发送/停止按钮）
│   │   ├── MessageItem.vue       # 单条消息渲染（用户/AI 消息 + Agent 思考）
│   │   ├── WelcomeView.vue       # 欢迎页（头像 + 推荐问题 + 关于我们）
│   │   └── AgentThought.vue      # AI Agent 思考过程展示组件
│   └── common/                   # 通用组件
│       ├── AppLayout.vue         # 应用布局（PC/H5 布局切换）
│       ├── ImagePreview.vue      # 图片预览弹窗
│       ├── LoadingDots.vue       # 加载动画（三点动画）
│       └── MarkdownRenderer.vue  # Markdown 内容渲染器
├── hooks/                        # 组合式函数
│   ├── useChat.ts                # 核心对话逻辑（发送消息、停止响应）
│   ├── useConversation.ts        # 对话管理（新建、切换、删除、重命名）
│   ├── useStreamResponse.ts      # SSE 流式响应处理（解析事件流）
│   ├── useImageUpload.ts         # 图片上传逻辑
│   ├── useDevice.ts              # 设备检测（PC/移动端判断）
│   ├── useNotification.ts        # 双端通知适配（PC: ElMessage / H5: Vant Toast）
│   ├── useScrollToBottom.ts      # 消息列表自动滚动到底部
│   └── useSoftKeyboard.ts        # 移动端软键盘适配
├── stores/                       # 状态管理
│   ├── modules/
│   │   ├── chat.ts               # 聊天状态（消息列表、对话列表、加载状态等）
│   │   └── app.ts                # 应用状态（图片预览等全局状态）
│   └── index.ts                  # Pinia 实例创建
├── types/                        # TypeScript 类型定义
│   ├── chat.ts                   # 聊天相关类型（IMessage、IConversation、IAgentThought）
│   └── api.ts                    # API 接口类型（请求/响应数据结构）
├── utils/                        # 工具函数
│   ├── constants.ts              # 常量定义（推荐问题、默认用户 ID）
│   └── formatters.ts             # 格式化工具函数
├── views/
│   └── ChatPage.vue              # 聊天主页面（唯一页面）
├── router/
│   └── index.ts                  # 路由配置（/ → /chat）
├── App.vue                       # 根组件
└── main.ts                       # 应用入口
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 配置环境变量

复制 `.env.development` 并修改 Dify API 配置：

```env
# 应用标题
VITE_APP_TITLE=你的应用名称

# Dify API 配置
VITE_DIFY_BASE_API=/dify-api
VITE_DIFY_API_URL=https://your-dify-domain.com/v1

# Dify API Key（开发环境直连）
VITE_DIFY_API_KEY=app-your-api-key-here
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

## 双端适配策略

本项目采用「同一路由 + 布局层切换」方案，核心通过 `useDevice()` hook 检测设备类型：

```
AppLayout.vue
├── PC  → 水平布局：左侧主内容区 + 右侧 ExpertSidebar(280px)
└── H5  → 垂直布局：顶部 MobileNavBar + 下方主内容区
```

| 层级   | 说明                                           |
| ------ | ---------------------------------------------- |
| 布局层 | `AppLayout.vue` 通过 v-if 切换 PC/H5 两套布局  |
| 组件层 | PC 专属组件 (`pc/`) 和 H5 专属组件 (`mobile/`) |
| 样式层 | 共享组件使用 Tailwind `md:` 响应式前缀         |
| 反馈层 | `useNotification` hook 根据端选择不同 UI 组件  |

## Dify API 接入

本项目设计了两种环境的接入方案：

- **开发环境**：前端直接通过 API Key 请求 Dify API（经 Vite proxy 代理）
- **生产环境**：通过 Nginx 反向代理转发，无需暴露 API Key

### 关键 API 接口

| 接口                                | 说明                     |
| ----------------------------------- | ------------------------ |
| `POST /chat-messages`               | 发送对话消息（SSE 流式） |
| `GET /conversations`                | 获取对话列表             |
| `GET /messages`                     | 获取对话历史消息         |
| `DELETE /conversations/:id`         | 删除对话                 |
| `POST /conversations/:id/name`      | 重命名对话               |
| `POST /chat-messages/:task_id/stop` | 停止 AI 生成             |

## NPM 脚本

| 命令              | 说明                       |
| ----------------- | -------------------------- |
| `npm run dev`     | 启动开发服务器             |
| `npm run build`   | TypeScript 检查 + 生产构建 |
| `npm run preview` | 预览生产构建结果           |
| `npm run lint`    | ESLint 检查并修复          |
| `npm run format`  | Prettier 格式化代码        |
| `npm run commit`  | 使用 Commitizen 规范化提交 |

## 部署说明

### Nginx 配置示例

```nginx
location /dify-api/ {
    proxy_pass https://your-dify-domain.com/v1/;
    proxy_set_header Authorization "Bearer your-api-key";
    proxy_set_header Content-Type "application/json";
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_buffering off;  # SSE 必须关闭缓冲
}
```

## License

MIT
