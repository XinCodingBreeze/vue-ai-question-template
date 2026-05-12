/**
 * 聊天核心 Hook - 发送消息与接收 AI 流式回复的完整流程
 *
 * 【发送消息流程】
 *   1. 用户在 ChatInput 输入文字/上传图片，点击发送
 *   2. handleSend() 调用 useChat.sendMessage(content, images)
 *   3. sendMessage 内部流程：
 *      a. 切换到对话视图（showChatView = true）
 *      b. 构建用户消息（IMessage, role='user'），添加到消息列表
 *      c. 构建 AI 空消息占位（role='assistant', isLoading=true），添加到消息列表
 *      d. 如果有图片，将图片URL附加到 query 中（Dify 平台需要）
 *      e. 调用 useStreamResponse.sendStream() 发起 SSE 流式请求
 *
 * 【SSE 流式响应处理】
 *   sendStream() 使用原生 fetch API + ReadableStream 处理 Server-Sent Events：
 *      ┌──────────────────────────────────────────────────┐
 *      │  POST /chat-messages                             │
 *      │  → response_mode: 'streaming'                    │
 *      │  → 服务端以 SSE 格式逐条返回事件                   │
 *      └──────────────────────────────────────────────────┘
 *               │
 *               ├── event: agent_thought  → 更新 AI 思考过程（工具调用、推理步骤）
 *               ├── event: agent_message  → 追加 AI 回复文本内容
 *               ├── event: message        → 追加 AI 回复文本内容（非 Agent 模式）
 *               ├── event: message_end    → 流结束，保存 conversationId，刷新对话列表
 *               └── event: error          → 显示错误信息
 *
 * 【停止响应】
 *   1. 前端调用 AbortController.abort() 中断 fetch 请求
 *   2. 同时调用后端 /stop API 通知 Dify 停止生成
 */
import { useChatStore } from '@/stores/modules/chat'
import { useStreamResponse } from '@/hooks/useStreamResponse'
import { stopResponse as stopResponseApi } from '@/api/modules/agent'
import type { IMessage, IUploadedImage } from '@/types/chat'
import type { IChatRequestFile } from '@/types/api'
import { DEFAULT_USER } from '@/utils/constants'

export function useChat() {
  const chatStore = useChatStore()
  const { sendStream, abortStream } = useStreamResponse()

  async function sendMessage(content: string, images?: IUploadedImage[]) {
    if (chatStore.isLoading) return

    chatStore.showChatView = true
    chatStore.isLoading = true

    // 构建用户消息
    const userMessage: IMessage = {
      id: Date.now(),
      role: 'user',
      content: content || '请帮我识别这张图片，并给出诊断建议。',
      timestamp: new Date(),
      images: images ? [...images] : undefined,
    }
    // 添加用户消息到列表
    chatStore.addMessage(userMessage)

    // 构建 AI 空消息占位
    const aiMessage: IMessage = {
      id: Date.now() + 1,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isLoading: true,
      agentThoughts: [],
    }
    // 添加 AI 空消息占位到列表
    chatStore.addMessage(aiMessage)

    // 构建文件参数
    let files: IChatRequestFile[] | undefined
    let query = content || '请帮我识别这张图片，并给出诊断建议。'

    if (images && images.length > 0) {
      files = images.map((img) => ({
        type: 'image' as const,
        transfer_method: 'remote_url' as const,
        url: img.url,
      }))
      // 在 query 中添加图片URL（让模型通过工具访问识别）
      const imageUrls = images.map((img) => img.url).join(' ')
      query = `${imageUrls} ${query}`
    }

    await sendStream(
      query,
      chatStore.currentConversationId,
      DEFAULT_USER,
      {
        onAgentThought: (thought) => {
          chatStore.updateLastAssistantThoughts(thought)
        },
        onMessage: (answerContent, taskId) => {
          chatStore.updateLastAssistantContent(answerContent)
          if (taskId) {
            chatStore.currentTaskId = taskId
          }
        },
        onMessageEnd: (conversationId) => {
          if (!chatStore.currentConversationId && conversationId) {
            chatStore.currentConversationId = conversationId
            chatStore.loadConversations(DEFAULT_USER)
          }
          chatStore.currentTaskId = ''
        },
        onError: (errorMsg) => {
          chatStore.updateLastAssistantContent(errorMsg || '抱歉，获取回复失败，请稍后重试')
          chatStore.currentTaskId = ''
        },
      },
      files,
    )

    chatStore.setLastAssistantLoading(false)
    chatStore.isLoading = false
  }

  /**
   * 停止响应
   */
  async function handleStopResponse() {
    if (!chatStore.currentTaskId) return

    abortStream()

    try {
      await stopResponseApi(chatStore.currentTaskId, DEFAULT_USER)
    } catch {
      // 忽略
    }

    chatStore.isLoading = false
    chatStore.setLastAssistantLoading(false)
    chatStore.currentTaskId = ''
  }

  return {
    sendMessage,
    handleStopResponse,
  }
}
