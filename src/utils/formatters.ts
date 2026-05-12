/**
 * 格式化工具输入参数（JSON 美化）
 */
export function formatToolInput(toolInput: string): string {
  try {
    const parsed = typeof toolInput === 'string' ? JSON.parse(toolInput) : toolInput
    return JSON.stringify(parsed, null, 2)
  } catch {
    return toolInput
  }
}
