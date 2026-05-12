<script setup lang="ts">
import { useAppStore } from '@/stores/modules/app'

defineOptions({ name: 'ImagePreview' })

const appStore = useAppStore()
</script>

<template>
  <el-dialog
    v-model="appStore.previewDialogVisible"
    title="图片预览"
    width="400px"
    append-to-body
    destroy-on-close
  >
    <img
      v-if="appStore.previewImageUrl"
      :src="appStore.previewImageUrl"
      class="w-full block"
      alt="预览图片"
    />
  </el-dialog>
</template>
