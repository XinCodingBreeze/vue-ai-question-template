/** Agent 思考步骤 */
export interface IAgentThought {
  id: string
  position: number
  thought: string
  observation: string
  tool: string
  toolInput: string
  expanded: boolean
}

/** 上传的图片 */
export interface IUploadedImage {
  id: string
  url: string
  file?: File
  uploadType: 'pest' | 'disease'
}

/** 消息 */
export interface IMessage {
  id: number | string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date | number
  isLoading?: boolean
  agentThoughts?: IAgentThought[]
  images?: IUploadedImage[]
}

/** 对话 */
export interface IConversation {
  id: string
  title: string
  conversationId: string
}
