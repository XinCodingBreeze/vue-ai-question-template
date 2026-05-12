/**
 * 聊天状态管理 - Pinia Store
 *
 * 管理整个聊天功能的核心状态：
 *   - messageList:           当前对话的消息列表（用户消息 + AI 回复）
 *   - conversationList:      历史对话列表
 *   - currentConversationId: 当前活跃的对话 ID（空字符串表示新对话）
 *   - isLoading:             AI 是否正在生成回复（控制输入框禁用/加载动画）
 *   - showChatView:          当前显示欢迎页还是对话页
 *
 * 数据流向：
 *   用户操作 → useChat/useConversation hooks → chatStore actions → 响应式更新 → 组件重渲染
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { IMessage, IConversation, IAgentThought } from '@/types/chat'
import {
  getConversations as fetchConversations,
  getConversationMessages as fetchMessages,
  deleteConversation as removeConversation,
  renameConversation as updateConversationName,
} from '@/api/modules/agent'

export const useChatStore = defineStore('chat', () => {
  const messageList = ref<IMessage[]>([])
  const conversationList = ref<IConversation[]>([])
  const currentConversationId = ref('')
  const isLoading = ref(false)
  const isLoadingHistory = ref(false)
  const isLoadingConversations = ref(false)
  const hasMoreConversations = ref(true)
  const currentTaskId = ref('') // 当前任务 ID
  const showChatView = ref(false)

  /**
   * 向当前消息列表追加一条新消息
   * @param message - 消息对象（用户或 AI）
   */
  function addMessage(message: IMessage) {
    messageList.value.push(message)
  }

  /**
   * 追加内容到最后一条 AI 回复消息的 content 中
   * 用于 SSE 流式传输时逐步拼接 AI 的回复内容
   * @param content - 本次接收到的文本片段
   */
  function updateLastAssistantContent(content: string) {
    const lastMessage = messageList.value[messageList.value.length - 1]
    if (lastMessage && lastMessage.role === 'assistant') {
      lastMessage.content += content
    }
  }

  /**
   * 更新/添加 Agent 思考过程（Agent Thought）到最后一条 AI 消息
   * 如果该 thought 已存在则替换（保留展开状态），否则追加
   * 用于流式接收 AI 的工具调用、观察结果等中间状态
   * @param thought - Agent 思考节点数据
   */
  function updateLastAssistantThoughts(thought: IAgentThought) {
    const lastMessage = messageList.value[messageList.value.length - 1]
    if (lastMessage && lastMessage.role === 'assistant' && lastMessage.agentThoughts) {
      const existingIndex = lastMessage.agentThoughts.findIndex((t) => t.id === thought.id)
      if (existingIndex > -1) {
        thought.expanded = lastMessage.agentThoughts[existingIndex].expanded
        lastMessage.agentThoughts.splice(existingIndex, 1, thought)
      } else {
        lastMessage.agentThoughts.push(thought)
      }
    }
  }

  /**
   * 设置最后一条 AI 回复消息的加载状态
   * @param loading - true 表示正在生成中，false 表示生成完毕
   */
  function setLastAssistantLoading(loading: boolean) {
    const lastMessage = messageList.value[messageList.value.length - 1]
    if (lastMessage && lastMessage.role === 'assistant') {
      lastMessage.isLoading = loading
    }
  }

  /**
   * 首次加载历史对话列表
   * 通常在页面初始化或用户登录后调用，会覆盖已有列表
   * @param user - 用户标识
   * @param limit - 每页加载数量，默认 20 条
   */
  async function loadConversations(user: string, limit = 20) {
    try {
      isLoadingConversations.value = true
      const res = await fetchConversations(user, limit)
      if (res && res.data) {
        conversationList.value = res.data.map((item) => ({
          id: item.id,
          title: item.name || '未命名对话',
          conversationId: item.id,
        }))
        hasMoreConversations.value = res.has_more ?? false
      }
    } catch {
      // 错误已在拦截器中处理
    } finally {
      isLoadingConversations.value = false
    }
  }

  /**
   * 分页加载更多历史对话（滚动加载/上拉加载）
   * 根据最后一条对话的 ID 作为游标向后查询
   * @param user - 用户标识
   * @param limit - 每页加载数量，默认 20 条
   */
  async function loadMoreConversations(user: string, limit = 20) {
    if (!hasMoreConversations.value || isLoadingConversations.value) return
    const lastItem = conversationList.value[conversationList.value.length - 1]
    if (!lastItem) return
    try {
      isLoadingConversations.value = true
      const res = await fetchConversations(user, limit, lastItem.id)
      if (res && res.data) {
        const newItems = res.data.map((item) => ({
          id: item.id,
          title: item.name || '未命名对话',
          conversationId: item.id,
        }))
        conversationList.value.push(...newItems)
        hasMoreConversations.value = res.has_more ?? false
      }
    } catch {
      // 错误已在拦截器中处理
    } finally {
      isLoadingConversations.value = false
    }
  }

  /**
   * 加载指定对话的历史消息记录
   * 将服务端返回的数据格式转换为前端 IMessage 结构，并分离用户消息与 AI 回复
   * @param conversationId - 对话 ID
   * @param user - 用户标识
   */
  async function loadConversationMessages(conversationId: string, user: string) {
    try {
      isLoadingHistory.value = true
      const res = await fetchMessages(conversationId, user)

      if (res && res.data) {
        messageList.value = []

        res.data.forEach((item) => {
          // 处理用户消息：移除 query 中的图片URL
          let userContent = item.query
          let messageFiles = item.message_files || []

          // 兜底：Dify 有时未返回 message_files，尝试从 query 中提取图片 URL
          if (messageFiles.length === 0) {
            const imageUrlRegex = /(https?:\/\/[^\s]+\.(?:png|jpg|jpeg|gif|webp|bmp))/gi
            const extractedUrls = [...item.query.matchAll(imageUrlRegex)].map((m) => m[0])
            if (extractedUrls.length > 0) {
              messageFiles = extractedUrls.map((url, idx) => ({
                id: `extracted-${idx}`,
                url,
                type: 'image',
              }))
            }
          }

          if (messageFiles.length > 0) {
            messageFiles.forEach((file) => {
              if (file.url) {
                userContent = userContent.replace(file.url, '').trim()
              }
            })
          }

          // 用户消息
          messageList.value.push({
            id: `${item.id}-user`,
            role: 'user',
            content: userContent,
            timestamp: item.created_at,
            images: messageFiles.map((f) => ({
              id: f.id,
              url: f.url,
              uploadType: 'pest' as const,
            })),
          })

          // AI 回复
          messageList.value.push({
            id: `${item.id}-assistant`,
            role: 'assistant',
            content: item.answer,
            timestamp: item.created_at,
            agentThoughts: item.agent_thoughts?.map((t) => ({
              id: t.id,
              position: t.position,
              thought: t.thought || '',
              observation: t.observation || '',
              tool: t.tool || '',
              toolInput: t.tool_input || '',
              expanded: false,
            })),
          })
        })
      }
    } catch {
      // 错误已在拦截器中处理
    } finally {
      isLoadingHistory.value = false
    }
  }

  /**
   * 删除指定对话
   * 先调用接口删除服务端数据，再从本地列表中移除该对话
   * @param conversationId - 要删除的对话 ID
   * @param user - 用户标识
   */
  async function deleteConversation(conversationId: string, user: string) {
    await removeConversation(conversationId, user)
    const index = conversationList.value.findIndex((h) => h.id === conversationId)
    if (index > -1) {
      conversationList.value.splice(index, 1)
    }
  }

  /**
   * 重命名指定对话
   * 先调用接口更新服务端数据，再同步修改本地列表中的标题
   * @param conversationId - 要重命名的对话 ID
   * @param name - 新对话名称
   * @param user - 用户标识
   */
  async function renameConversation(conversationId: string, name: string, user: string) {
    await updateConversationName(conversationId, name, user)
    const conversation = conversationList.value.find((h) => h.id === conversationId)
    if (conversation) {
      conversation.title = name
    }
  }

  /**
   * 创建新对话 / 返回欢迎页
   * 清空当前对话 ID 和消息列表，重置任务 ID，并切换回欢迎视图
   */
  function createNewChat() {
    showChatView.value = false
    currentConversationId.value = ''
    messageList.value = []
    currentTaskId.value = ''
  }

  /**
   * 重置所有聊天相关状态为初始值
   * 用于退出登录、切换用户或需要彻底清空的场景
   */
  function resetState() {
    messageList.value = []
    conversationList.value = []
    currentConversationId.value = ''
    isLoading.value = false
    isLoadingHistory.value = false
    isLoadingConversations.value = false
    hasMoreConversations.value = true
    currentTaskId.value = ''
    showChatView.value = false
  }

  return {
    messageList,
    conversationList,
    currentConversationId,
    isLoading,
    isLoadingHistory,
    isLoadingConversations,
    hasMoreConversations,
    currentTaskId,
    showChatView,
    addMessage,
    updateLastAssistantContent,
    updateLastAssistantThoughts,
    setLastAssistantLoading,
    loadConversations,
    loadMoreConversations,
    loadConversationMessages,
    deleteConversation,
    renameConversation,
    createNewChat,
    resetState,
  }
})
