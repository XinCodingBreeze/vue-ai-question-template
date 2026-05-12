<script setup lang="ts">
  /**
   * 聊天输入组件 - 共享组件，PC/H5 共用
   *
   * 【功能】
   *   - 文本输入（el-input textarea）
   *   - 图片上传（病虫害图片识别，通过 el-dropdown 选择类型）
   *   - 发送消息 / 停止响应
   *   - 键盘快捷键（Enter 发送，Shift+Enter 换行）
   *   - H5 软键盘弹起时自动调整底部间距（useSoftKeyboard）
   *
   * 【双端差异】
   *   - 「Enter发送/Shift+Enter换行」提示文字通过 hidden md:inline 仅在 PC 端显示
   *   - 发送按钮/上传按钮统一使用 min-h-[44px] min-w-[44px] 确保 H5 下触控面积
   *   - H5 下通过 useSoftKeyboard 监听虚拟键盘高度，动态添加底部 padding
   */
  import { ref } from 'vue'
  import { useChatStore } from '@/stores/modules/chat'
  import { useChat } from '@/hooks/useChat'
  import { useImageUpload } from '@/hooks/useImageUpload'
  import { useDevice } from '@/hooks/useDevice'
  import { useSoftKeyboard } from '@/hooks/useSoftKeyboard'

  defineOptions({ name: 'ChatInput' })

  const chatStore = useChatStore()
  const { sendMessage, handleStopResponse } = useChat()
  const { uploadedImages, isUploading, triggerUpload, removeImage, clearImages } = useImageUpload()
  const { isMobile } = useDevice()
  const { keyboardHeight, isKeyboardVisible } = useSoftKeyboard()

  const userInput = ref('')
  const uploadDropdownVisible = ref(false)

  function handleSend() {
    if (chatStore.isLoading || isUploading.value) return
    if (!userInput.value.trim() && uploadedImages.value.length === 0) return

    const content = userInput.value
    const images = [...uploadedImages.value]

    userInput.value = ''
    clearImages()

    sendMessage(content, images.length > 0 ? images : undefined)
  }

  function handleKeyDown(e: Event | KeyboardEvent) {
    if ('key' in e && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleUploadCommand(command: string) {
    triggerUpload(command as 'pest' | 'disease')
  }

  function getAutoPrompt(type: 'pest' | 'disease') {
    if (!userInput.value.trim()) {
      const uploadType = type === 'pest' ? '虫害' : '病害'
      userInput.value = `请帮我识别这张${uploadType}图片，并给出诊断建议。`
    }
  }

  function handleRemoveImage(index: number) {
    removeImage(index)
    if (uploadedImages.value.length === 0 && userInput.value.includes('请帮我识别这张')) {
      userInput.value = ''
    }
  }
</script>

<template>
  <div
    class="shrink-0 mt-5"
    :style="isKeyboardVisible ? { paddingBottom: keyboardHeight + 'px' } : {}"
  >
    <div class="bg-white shadow-md rounded-xl p-4">
      <!-- 已上传图片预览 -->
      <div v-if="uploadedImages.length > 0" class="flex gap-3 mb-3 flex-wrap">
        <div
          v-for="(image, index) in uploadedImages"
          :key="index"
          class="relative w-20 h-20 rounded-lg overflow-hidden border border-[var(--color-border)]"
        >
          <el-image
            :src="image.url"
            :preview-src-list="uploadedImages.map((i) => i.url)"
            :initial-index="index"
            fit="cover"
            hide-on-click-modal
            class="w-full h-full cursor-pointer"
          />
          <div
            class="absolute top-1 right-1 w-4 h-4 bg-white/90 rounded-full shadow-sm flex items-center justify-center cursor-pointer hover:bg-white transition-colors"
            @click.stop="handleRemoveImage(index)"
          >
            <el-icon class="!text-gray-400 text-[8px]">
              <Close />
            </el-icon>
          </div>
        </div>
      </div>

      <!-- 输入框 -->
      <el-input
        v-model="userInput"
        type="textarea"
        :rows="3"
        placeholder="请在这里输入你想问的问题"
        :disabled="chatStore.isLoading || isUploading"
        resize="none"
        @keydown="handleKeyDown"
      />

      <!-- 操作区 -->
      <div class="flex justify-between items-center mt-3">
        <div class="flex items-center">
          <el-dropdown
            trigger="click"
            :disabled="chatStore.isLoading || isUploading"
            @command="handleUploadCommand"
            @visible-change="uploadDropdownVisible = $event"
          >
            <span
              class="cursor-pointer p-1 flex items-center transition-transform hover:scale-110 min-h-[44px] min-w-[44px] justify-center"
              :class="{ 'opacity-50 cursor-not-allowed': chatStore.isLoading || isUploading }"
            >
              <img
                v-if="!uploadDropdownVisible"
                src="@/assets/images/UploadImage.png"
                alt="上传"
                class="h-[18px]"
              />
              <img
                v-else
                src="@/assets/images/UploadImage-active.png"
                alt="上传"
                class="h-[18px]"
              />
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="pest" @click="getAutoPrompt('pest')">
                  虫害图片上传
                </el-dropdown-item>
                <el-dropdown-item command="disease" @click="getAutoPrompt('disease')">
                  病害图片上传
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

        <div class="flex items-center gap-4">
          <span class="text-xs text-[var(--color-text-secondary)] hidden md:inline">
            Enter发送/Shift+Enter换行
          </span>
          <el-button
            v-if="chatStore.isLoading"
            type="danger"
            size="small"
            @click="handleStopResponse"
          >
            停止响应
          </el-button>
          <img
            class="h-[26px] cursor-pointer transition-transform hover:scale-110 min-h-[28px] min-w-[28px] object-contain"
            :class="{ 'opacity-50 pointer-events-none': chatStore.isLoading || isUploading }"
            src="@/assets/images/send.png"
            alt="发送"
            @click="handleSend"
          />
        </div>
      </div>
    </div>
  </div>
</template>
