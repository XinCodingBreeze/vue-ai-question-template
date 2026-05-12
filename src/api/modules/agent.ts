import { difyRequest } from '@/api/difyRequest'
import request from '@/api/request'
import type { IDifyResponse, IConversationRaw, IMessageRaw, IFileUploadResponse } from '@/types/api'

/**
 * 获取对话列表（游标分页）
 * @param user 用户标识
 * @param limit 每页条数
 * @param lastId 上一页最后一条的 ID，用于加载下一页
 */
export function getConversations(
  user = 'default-user',
  limit = 20,
  lastId?: string,
): Promise<IDifyResponse<IConversationRaw[]>> {
  return difyRequest({
    url: '/conversations',
    method: 'get',
    params: { user, limit, ...(lastId ? { last_id: lastId } : {}) },
  })
}

/**
 * 获取对话历史消息
 */
export function getConversationMessages(
  conversationId: string,
  user = 'default-user',
): Promise<IDifyResponse<IMessageRaw[]>> {
  return difyRequest({
    url: '/messages',
    method: 'get',
    params: { conversation_id: conversationId, user, limit: 20 },
  })
}

/**
 * 删除对话
 */
export function deleteConversation(conversationId: string, user = 'default-user'): Promise<void> {
  return difyRequest({
    url: `/conversations/${conversationId}`,
    method: 'delete',
    data: { user },
  })
}

/**
 * 重命名对话
 */
export function renameConversation(
  conversationId: string,
  name: string,
  user = 'default-user',
): Promise<void> {
  return difyRequest({
    url: `/conversations/${conversationId}/name`,
    method: 'post',
    data: { name, user, auto_generate: false },
  })
}

/**
 * 停止响应
 */
export function stopResponse(taskId: string, user = 'default-user'): Promise<void> {
  return difyRequest({
    url: `/chat-messages/${taskId}/stop`,
    method: 'post',
    data: { user },
  })
}

/**
 * 文件上传（上传到后端服务器）
 */
export function uploadFile(file: File): Promise<IFileUploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  return request({
    url: '/ai/file/upload',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
