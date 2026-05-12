/**
 * 通知反馈 Hook - 双端区分的「第四层 - 反馈层」
 *
 * 同一业务操作（成功提示、警告、确认弹窗、输入弹窗）在不同端使用不同 UI 组件：
 *
 *  操作          │  PC端 (Element Plus)          │  H5端 (Vant)
 *  ─────────────┼──────────────────────────────┼─────────────────────
 *  成功提示      │  ElMessage.success()         │  showToast({ type: 'success' })
 *  警告提示      │  ElMessage.warning()         │  showToast({ type: 'fail' })
 *  错误提示      │  ElMessage.error()           │  showToast({ type: 'fail' })
 *  确认弹窗      │  ElMessageBox.confirm()      │  showDialog()
 *  输入弹窗      │  ElMessageBox.prompt()       │  ElMessageBox.prompt()（Vant无原生prompt）
 *
 *  判断依据：appStore.isMobile（来自 useDevice → useMediaQuery）
 */
import { ElMessage, ElMessageBox } from 'element-plus'
import { showToast, showDialog } from 'vant'
import { useAppStore } from '@/stores/modules/app'

export function useNotification() {
  const appStore = useAppStore()

  function showSuccess(message: string) {
    if (appStore.isMobile) {
      showToast({ message, type: 'success' })
    } else {
      ElMessage.success(message)
    }
  }

  function showWarning(message: string) {
    if (appStore.isMobile) {
      showToast({ message, type: 'fail' })
    } else {
      ElMessage.warning(message)
    }
  }

  function showError(message: string) {
    if (appStore.isMobile) {
      showToast({ message, type: 'fail' })
    } else {
      ElMessage.error(message)
    }
  }

  async function showConfirm(message: string, title = '提示'): Promise<boolean> {
    try {
      if (appStore.isMobile) {
        await showDialog({ title, message })
        return true
      } else {
        await ElMessageBox.confirm(message, title)
        return true
      }
    } catch {
      return false
    }
  }

  async function showPrompt(message: string, title = '提示'): Promise<string | null> {
    try {
      if (appStore.isMobile) {
        // Vant 没有原生 prompt 组件，H5端也使用 ElMessageBox.prompt 作为兜底
        const { value } = await ElMessageBox.prompt(message, title)
        return value
      } else {
        const { value } = await ElMessageBox.prompt(message, title)
        return value
      }
    } catch {
      return null
    }
  }

  // 确认消息
  async function showConfirmMessage(
    message: string,
    title = '提示',
    type = 'warning',
  ): Promise<boolean> {
    try {
      if (appStore.isMobile) {
        await showDialog({ title, message })
        return true
      } else {
        await ElMessageBox.confirm(message, title, {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: type as 'warning' | 'success' | 'info' | 'error',
        })
        return true
      }
    } catch {
      return false
    }
  }

  return {
    showSuccess,
    showWarning,
    showError,
    showConfirm,
    showPrompt,
    showConfirmMessage,
  }
}
