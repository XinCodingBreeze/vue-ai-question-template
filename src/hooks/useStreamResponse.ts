/**
 * SSE 流式响应 Hook - 与 Dify 平台的核心通信层
 *
 * 【为什么不用 axios？】
 *   axios 不支持 ReadableStream，无法逐块读取 SSE 响应。
 *   因此使用原生 fetch API + response.body.getReader() 实现逐行解析。
 *
 * 【缓冲区机制】
 *   SSE 数据以 chunk 形式到达，一个 JSON 可能被分割到两个 chunk 中。
 *   通过 buffer 变量缓存不完整的行，下一个 chunk 到达时拼接后再解析，
 *   避免 JSON.parse 失败。
 *
 * 【开发/生产环境路由策略】
 *   开发环境：使用 VITE_DIFY_API_KEY 作为 Bearer Token 直连 Dify API
 *   生产环境：使用 VITE_DIFY_API_PATH 作为 nginx 反向代理路径，无需暴露 API Key
 *
 * 【中断机制】
 *   通过 AbortController 实现用户主动停止：
 *   abortStream() → controller.abort() → fetch 抛出 AbortError → 捕获后静默处理
 */
import { ref } from 'vue'
import type { IAgentThought } from '@/types/chat'
import type { IChatRequestFile } from '@/types/api'

interface IStreamCallbacks {
  onAgentThought?: (thought: IAgentThought) => void
  onMessage?: (content: string, taskId: string) => void
  onMessageEnd?: (conversationId: string) => void
  onError?: (error: string) => void
}

export function useStreamResponse() {
  const isStreaming = ref(false)
  let abortController: AbortController | null = null

  async function sendStream(
    query: string,
    conversationId: string,
    user: string,
    callbacks: IStreamCallbacks,
    files?: IChatRequestFile[],
  ) {
    isStreaming.value = true
    abortController = new AbortController()

    // 构建 headers
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    // 构建 API 路径
    let apiPath: string

    if (import.meta.env.DEV) {
      // 开发环境：使用 API Key 直连
      const apiKey = import.meta.env.VITE_DIFY_API_KEY
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`
      }
      apiPath = import.meta.env.VITE_DIFY_API_URL || 'https://dify.nyag.com.cn/v1'
    } else {
      // 生产环境：通过 nginx 反向代理
      apiPath = import.meta.env.VITE_DIFY_API_PATH || '/dify-api'
    }

    // 构建请求体
    const requestBody: Record<string, unknown> = {
      inputs: {},
      query,
      response_mode: 'streaming',
      conversation_id: conversationId || '',
      user,
    }

    if (files && files.length > 0) {
      requestBody.files = files
    }

    try {
      const response = await fetch(`${apiPath}/chat-messages`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
        signal: abortController.signal,
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        // 将 chunk 添加到 buffer
        buffer += decoder.decode(value, { stream: true })
        // 尝试解析 buffer 中的 JSON 数据
        const lines = buffer.split('\n')
        // 保留最后一个可能不完整的行，等待下一次 chunk
        buffer = lines.pop() || ''

        // 遍历所有完整的行
        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || !trimmed.startsWith('data: ')) continue

          const data = trimmed.slice(6)
          if (data === '[DONE]') continue

          try {
            const json = JSON.parse(data)

            if (json.event === 'agent_thought') {
              const thought: IAgentThought = {
                id: json.id,
                position: json.position,
                thought: json.thought || '',
                observation: json.observation || '',
                tool: json.tool || '',
                toolInput: json.tool_input || '',
                expanded: false,
              }
              callbacks.onAgentThought?.(thought)
            } else if (json.event === 'agent_message' || json.event === 'message') {
              callbacks.onMessage?.(json.answer || '', json.task_id || '')
            } else if (json.event === 'message_end') {
              callbacks.onMessageEnd?.(json.conversation_id || '')
            } else if (json.event === 'error') {
              callbacks.onError?.(JSON.stringify(json))
            }
          } catch {
            // 解析失败跳过
          }
        }
      }

      // 处理 buffer 中剩余的数据
      if (buffer.trim().startsWith('data: ')) {
        const data = buffer.trim().slice(6)
        if (data !== '[DONE]') {
          try {
            const json = JSON.parse(data)
            if (json.event === 'message_end') {
              callbacks.onMessageEnd?.(json.conversation_id || '')
            }
          } catch {
            // 忽略解析失败
          }
        }
      }
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        // 用户主动中断，不做处理
      } else {
        console.error('流式响应失败:', error)
        callbacks.onError?.('获取回复失败，请稍后重试')
      }
    } finally {
      isStreaming.value = false
      abortController = null
    }
  }

  function abortStream() {
    if (abortController) {
      abortController.abort()
      abortController = null
      isStreaming.value = false
    }
  }

  return {
    isStreaming,
    sendStream,
    abortStream,
  }
}
