/**
 * 对话管理 Hook - 封装对话的 CRUD 操作
 *
 * 提供统一的对话管理接口，供 PC 端（ExpertSidebar）和 H5 端（MobileConversationDrawer）共同使用。
 * 两端的交互方式不同（PC hover下拉菜单 vs H5 SwipeCell左滑按钮），但底层逻辑完全复用。
 *
 * 操作：加载对话列表 / 加载历史消息 / 重命名 / 删除 / 新建对话
 */
import { useChatStore } from '@/stores/modules/chat'
import { useNotification } from '@/hooks/useNotification'
import { DEFAULT_USER } from '@/utils/constants'

export function useConversation() {
  const chatStore = useChatStore()
  const { showSuccess, showConfirm, showPrompt, showConfirmMessage } = useNotification()

  async function loadConversations() {
    await chatStore.loadConversations(DEFAULT_USER)
  }

  async function loadMoreConversations() {
    await chatStore.loadMoreConversations(DEFAULT_USER)
  }

  async function loadMessages(conversationId: string) {
    chatStore.showChatView = true
    chatStore.currentConversationId = conversationId
    await chatStore.loadConversationMessages(conversationId, DEFAULT_USER)
  }

  async function handleRename(conversationId: string) {
    const name = await showPrompt('请输入新的对话名称')
    if (name) {
      await chatStore.renameConversation(conversationId, name, DEFAULT_USER)
      showSuccess('重命名成功')
    }
  }

  async function handleDelete(conversationId: string) {
    const confirmed = await showConfirmMessage('确认删除该对话记录？', '提示', 'error')
    if (confirmed) {
      await chatStore.deleteConversation(conversationId, DEFAULT_USER)
      showSuccess('删除成功')

      if (chatStore.currentConversationId === conversationId) {
        chatStore.createNewChat()
      }
    }
  }

  function handleNewChat() {
    chatStore.createNewChat()
  }

  return {
    loadConversations,
    loadMoreConversations,
    loadMessages,
    handleRename,
    handleDelete,
    handleNewChat,
  }
}
