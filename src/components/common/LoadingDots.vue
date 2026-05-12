<script setup lang="ts">
defineOptions({ name: 'LoadingDots' })
</script>

<template>
  <div class="flex gap-1 mt-2">
    <span
      v-for="i in 3"
      :key="i"
      class="w-2 h-2 rounded-full bg-current opacity-40"
      :style="{ animationDelay: `${(i - 1) * 0.2}s` }"
      style="animation: dotFlashing 1s infinite"
    />
  </div>
</template>
