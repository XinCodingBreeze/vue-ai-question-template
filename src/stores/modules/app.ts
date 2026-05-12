/**
 * 应用全局状态管理 - Pinia Store
 *
 * 管理与具体业务无关的全局 UI 状态：
 *   - isMobile:              响应式设备类型检测（与 useDevice hook 使用同一数据源）
 *   - sidebarVisible:        H5 端对话列表抽屉的显示状态
 *   - previewDialogVisible:  图片预览弹窗的显示状态
 *   - previewImageUrl:       当前预览的图片 URL
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'

export const useAppStore = defineStore('app', () => {
  const isMobile = useMediaQuery('(max-width: 768px)')
  const sidebarVisible = ref(false)
  const previewImageUrl = ref('')
  const previewDialogVisible = ref(false)

  /**
   * 计算属性：当前设备类型
   * 根据 isMobile 的值返回 'mobile' 或 'pc'，用于组件内部的条件渲染逻辑
   */
  const deviceType = computed(() => (isMobile.value ? 'mobile' : 'pc'))

  /**
   * 切换侧边栏（H5 端对话列表抽屉）的显示/隐藏状态
   * 通常在移动端点击汉堡菜单或遮罩层时调用
   */
  function toggleSidebar() {
    sidebarVisible.value = !sidebarVisible.value
  }

  /**
   * 打开图片预览弹窗
   * @param url - 需要预览的图片地址
   */
  function showImagePreview(url: string) {
    previewImageUrl.value = url
    previewDialogVisible.value = true
  }

  /**
   * 关闭图片预览弹窗并清空预览图片地址
   */
  function closeImagePreview() {
    previewDialogVisible.value = false
    previewImageUrl.value = ''
  }

  return {
    isMobile,
    deviceType,
    sidebarVisible,
    previewImageUrl,
    previewDialogVisible,
    toggleSidebar,
    showImagePreview,
    closeImagePreview,
  }
})
