<script setup lang="ts">
/**
 * 根组件 - 提供 router-view 出口 + Element Plus 中文语言配置
 *
 * 路由结构：
 *   / → 重定向到 /chat
 *   /chat → ChatPage.vue（懒加载）
 *
 * ChatPage 内部通过 AppLayout 组件统一管理 PC/H5 双端布局切换
 */
import zhCn from 'element-plus/es/locale/lang/zh-cn'

defineOptions({ name: 'App' })
</script>

<template>
  <el-config-provider :locale="zhCn">
    <router-view />
  </el-config-provider>
</template>
