<script setup lang="ts">
import { computed } from 'vue'
import { Marked } from 'marked'

defineOptions({ name: 'MarkdownRenderer' })

const props = defineProps<{
  content: string
}>()

const marked = new Marked({
  breaks: true,
  gfm: true,
})

const renderedContent = computed(() => {
  if (!props.content) return ''
  return marked.parse(props.content) as string
})
</script>

<template>
  <div class="markdown-body" v-html="renderedContent" />
</template>
