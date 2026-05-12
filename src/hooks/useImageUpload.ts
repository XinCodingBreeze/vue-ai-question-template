import { ref } from 'vue'
import { uploadFile } from '@/api/modules/agent'
import type { IUploadedImage } from '@/types/chat'
import { useNotification } from '@/hooks/useNotification'

export function useImageUpload() {
  const uploadedImages = ref<IUploadedImage[]>([])
  const isUploading = ref(false)
  const { showSuccess, showWarning, showError } = useNotification()

  function triggerUpload(type: 'pest' | 'disease') {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'

    input.onchange = async (e: Event) => {
      const target = e.target as HTMLInputElement
      const file = target.files?.[0]
      if (!file) return

      if (!file.type.startsWith('image/')) {
        showWarning('请选择图片文件')
        return
      }

      if (file.size > 10 * 1024 * 1024) {
        showWarning('图片大小不能超过 10MB')
        return
      }

      try {
        isUploading.value = true
        const res = await uploadFile(file)

        if (res && res.code === 200 && res.data) {
          uploadedImages.value.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            url: res.data,
            file,
            uploadType: type,
          })
          showSuccess('图片上传成功')
        } else {
          showError(res.msg || '图片上传失败，请重试')
        }
      } catch {
        showError('图片上传失败')
      } finally {
        isUploading.value = false
      }
    }

    input.click()
  }

  function removeImage(index: number) {
    uploadedImages.value.splice(index, 1)
  }

  function clearImages() {
    uploadedImages.value = []
  }

  return {
    uploadedImages,
    isUploading,
    triggerUpload,
    removeImage,
    clearImages,
  }
}
