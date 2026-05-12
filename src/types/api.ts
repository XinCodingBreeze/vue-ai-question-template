/** Dify 通用响应 */
export interface IDifyResponse<T> {
  data: T
  has_more?: boolean
  limit?: number
}

/** Dify 原始对话数据 */
export interface IConversationRaw {
  id: string
  name: string
  created_at: number
}

/** Dify 原始消息数据 */
export interface IMessageRaw {
  id: string
  query: string
  answer: string
  created_at: number
  message_files: IMessageFile[]
  agent_thoughts: IAgentThoughtRaw[]
}

/** 消息附件 */
export interface IMessageFile {
  id: string
  url: string
  type: string
}

/** Agent 思考步骤原始数据 */
export interface IAgentThoughtRaw {
  id: string
  position: number
  thought: string
  observation: string
  tool: string
  tool_input: string
}

/** 聊天请求参数 */
export interface IChatRequest {
  query: string
  conversationId?: string
  user: string
  files?: IChatRequestFile[]
}

/** 聊天请求中的文件 */
export interface IChatRequestFile {
  type: 'image'
  transfer_method: 'remote_url'
  url: string
}

/** 文件上传响应 */
export interface IFileUploadResponse {
  msg: string
  code: number
  data: string
}
