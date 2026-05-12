import pxToViewport from 'postcss-px-to-viewport-8-plugin'

export default {
  plugins: [
    pxToViewport({
      viewportWidth: 375, // 设计稿宽度
      unitToConvert: 'px', // 转换的单位
      viewportUnit: 'vw', // 视口单位
      fontViewportUnit: 'vw', // 字体视口单位
      unitPrecision: 5, // 单位转换后保留的精度
      minPixelValue: 1, // 设置最小的转换数值
      mediaQuery: false, // 是否转换媒体查询中的px
      selectorBlackList: ['.ignore-vw', /^\.el-/], // 需要忽略的CSS选择器
      exclude: [/node_modules\/element-plus/], // 需要排除的文件
      include: [/src\//, /node_modules\/vant/], // 需要包含的文件
    }),
  ],
}
