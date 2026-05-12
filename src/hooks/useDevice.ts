/**
 * 设备类型检测 Hook - 双端区分的核心判断依据
 *
 * 原理：
 *   通过 VueUse 的 useMediaQuery 监听 CSS Media Query `(max-width: 768px)`
 *   当屏幕宽度 ≤ 768px 时判定为 H5 移动端，否则判定为 PC 桌面端。
 *   该值是响应式的 Ref<boolean>，窗口缩放时会实时更新。
 *
 * 使用方式：
 *   - AppLayout.vue 中用 isMobile 切换整体布局（PC横向 / H5纵向）
 *   - 各组件中通过 isMobile 决定渲染 PC 专属组件还是 H5 专属组件
 *   - deviceType 用于需要字符串判断的场景（如日志输出）
 *
 * 为何使用 768px 作为分界点：
 *   768px 是业界通用的平板/手机分界线，也与 Tailwind CSS 的 md: 断点对齐
 *   这样可以保证 JS 逻辑判断和 CSS 响应式类的行为一致
 */
import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'

export function useDevice() {
  // 实时监听屏幕宽度变化，≤768px 即为移动端
  const isMobile = useMediaQuery('(max-width: 768px)')
  const deviceType = computed(() => (isMobile.value ? 'mobile' : 'pc'))

  return {
    isMobile,
    deviceType,
  }
}
