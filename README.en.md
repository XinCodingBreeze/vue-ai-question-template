# Vue AI Chat Template

> An AI conversational application template based on Vue 3 + Dify API, with responsive support for both desktop and mobile.

[中文文档](./README.md)

## Screenshots

> Screenshots are placed in `docs/screenshots/` directory

| Desktop                                               | Mobile                                                   |
| ----------------------------------------------------- | -------------------------------------------------------- |
| ![Desktop Chat](./docs/screenshots/pc-chat.png)       | ![Mobile Chat](./docs/screenshots/mobile-chat.png)       |
| ![Desktop Welcome](./docs/screenshots/pc-welcome.png) | ![Mobile Welcome](./docs/screenshots/mobile-welcome.png) |

## Features

- 🤖 **AI Streaming Chat** - Real-time SSE streaming output with stop generation support
- 💬 **Conversation Management** - Create, list, rename, and delete conversations
- 🖼️ **Image Upload** - Upload images for AI recognition and analysis
- 📱 **Dual-Platform Adaptive** - One codebase for both desktop and mobile with responsive layout
- 🧠 **Agent Thought Process** - Display AI tool calls, reasoning steps, and intermediate results
- 🎨 **Markdown Rendering** - Full Markdown support for AI responses
- 📋 **Paginated Loading** - Scroll-based pagination for conversation history

## Tech Stack

| Category          | Technology                             |
| ----------------- | -------------------------------------- |
| Framework         | Vue 3 + TypeScript + Vite              |
| State Management  | Pinia                                  |
| Router            | Vue Router 4                           |
| UI Libraries      | Element Plus (Desktop) + Vant (Mobile) |
| CSS Solution      | Tailwind CSS 4                         |
| Mobile Adaptation | postcss-px-to-viewport                 |
| HTTP Client       | Axios + Fetch (SSE Streaming)          |
| AI Backend        | Dify API                               |
| Code Quality      | ESLint + Prettier + Husky + Commitlint |

## Project Structure

```
src/
├── api/                          # API Layer
│   ├── modules/
│   │   └── agent.ts              # Dify conversation APIs (list/messages/delete/rename/stop/upload)
│   ├── difyRequest.ts            # Dify API request wrapper (interceptors, error handling)
│   └── request.ts                # General backend request wrapper
├── assets/                       # Static Assets
│   ├── images/                   # Image resources (avatars, icons, guides)
│   └── styles/                   # Global styles
│       ├── index.css             # Style entry (imports Tailwind + sub-styles)
│       ├── variables.css         # CSS variable definitions (theme colors, spacing)
│       ├── markdown.css          # Markdown rendering styles
│       └── transitions.css       # Transition animations
├── components/                   # Component Layer
│   ├── business/                 # Business components
│   │   ├── pc/
│   │   │   └── ExpertSidebar.vue # Desktop sidebar (Logo + conversation list + menu)
│   │   ├── mobile/
│   │   │   ├── MobileNavBar.vue              # Mobile top navigation bar
│   │   │   └── MobileConversationDrawer.vue  # Mobile slide-out conversation drawer
│   │   ├── ChatView.vue          # Chat message list view
│   │   ├── ChatInput.vue         # Input area (textarea + image upload + send/stop button)
│   │   ├── MessageItem.vue       # Single message renderer (user/AI + Agent thoughts)
│   │   ├── WelcomeView.vue       # Welcome page (avatar + suggested questions + about)
│   │   └── AgentThought.vue      # AI Agent thought process display
│   └── common/                   # Common components
│       ├── AppLayout.vue         # App layout (Desktop/Mobile layout switching)
│       ├── ImagePreview.vue      # Image preview modal
│       ├── LoadingDots.vue       # Loading animation (three dots)
│       └── MarkdownRenderer.vue  # Markdown content renderer
├── hooks/                        # Composables
│   ├── useChat.ts                # Core chat logic (send message, stop response)
│   ├── useConversation.ts        # Conversation management (create, switch, delete, rename)
│   ├── useStreamResponse.ts      # SSE stream response handler (event parsing)
│   ├── useImageUpload.ts         # Image upload logic
│   ├── useDevice.ts              # Device detection (Desktop/Mobile)
│   ├── useNotification.ts        # Dual-platform notifications (PC: ElMessage / H5: Vant Toast)
│   ├── useScrollToBottom.ts      # Auto-scroll to bottom for message list
│   └── useSoftKeyboard.ts        # Mobile soft keyboard adaptation
├── stores/                       # State Management
│   ├── modules/
│   │   ├── chat.ts               # Chat state (messages, conversations, loading states)
│   │   └── app.ts                # App state (image preview, global states)
│   └── index.ts                  # Pinia instance creation
├── types/                        # TypeScript Type Definitions
│   ├── chat.ts                   # Chat types (IMessage, IConversation, IAgentThought)
│   └── api.ts                    # API types (request/response data structures)
├── utils/                        # Utilities
│   ├── constants.ts              # Constants (suggested questions, default user ID)
│   └── formatters.ts             # Formatting utilities
├── views/
│   └── ChatPage.vue              # Main chat page (single page)
├── router/
│   └── index.ts                  # Router config (/ → /chat)
├── App.vue                       # Root component
└── main.ts                       # App entry point
```

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Copy `.env.development` and modify Dify API configuration:

```env
# App Title
VITE_APP_TITLE=Your App Name

# Dify API Configuration
VITE_DIFY_BASE_API=/dify-api
VITE_DIFY_API_URL=https://your-dify-domain.com/v1

# Dify API Key (direct connection in development)
VITE_DIFY_API_KEY=app-your-api-key-here
```

### Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000

### Build for Production

```bash
npm run build
```

## Dual-Platform Adaptation Strategy

This project uses a "shared routes + layout switching" approach, with device detection via `useDevice()` hook:

```
AppLayout.vue
├── Desktop → Horizontal layout: main content area + ExpertSidebar(280px)
└── Mobile  → Vertical layout: MobileNavBar + main content area
```

| Layer     | Description                                                         |
| --------- | ------------------------------------------------------------------- |
| Layout    | `AppLayout.vue` switches between Desktop/Mobile layouts via v-if    |
| Component | Desktop-specific (`pc/`) and Mobile-specific (`mobile/`) components |
| Style     | Shared components use Tailwind `md:` responsive prefixes            |
| Feedback  | `useNotification` hook selects UI components based on platform      |

## Dify API Integration

Two environment strategies are designed:

- **Development**: Frontend directly requests Dify API with API Key (via Vite proxy)
- **Production**: Requests forwarded through Nginx reverse proxy (no API Key exposure)

### Key API Endpoints

| Endpoint                            | Description                       |
| ----------------------------------- | --------------------------------- |
| `POST /chat-messages`               | Send chat message (SSE streaming) |
| `GET /conversations`                | Get conversation list             |
| `GET /messages`                     | Get conversation history messages |
| `DELETE /conversations/:id`         | Delete conversation               |
| `POST /conversations/:id/name`      | Rename conversation               |
| `POST /chat-messages/:task_id/stop` | Stop AI generation                |

## NPM Scripts

| Command           | Description                         |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start development server            |
| `npm run build`   | TypeScript check + production build |
| `npm run preview` | Preview production build            |
| `npm run lint`    | ESLint check and fix                |
| `npm run format`  | Prettier code formatting            |
| `npm run commit`  | Commitizen standardized commit      |

## Deployment

### Nginx Configuration Example

```nginx
location /dify-api/ {
    proxy_pass https://your-dify-domain.com/v1/;
    proxy_set_header Authorization "Bearer your-api-key";
    proxy_set_header Content-Type "application/json";
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_buffering off;  # Required for SSE
}
```

## License

MIT
