export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // type 必须是以下之一
    'type-enum': [
      2,
      'always',
      [
        'feat',     // 新功能
        'fix',      // 修复 Bug
        'docs',     // 文档变更
        'style',    // 代码格式（不影响功能）
        'refactor', // 重构（既不修复 Bug 也不添加新功能）
        'perf',     // 性能优化
        'test',     // 添加测试
        'build',    // 构建相关（依赖升级等）
        'ci',       // CI/CD 配置
        'chore',    // 其他杂项
        'revert',   // 回滚
      ],
    ],
    // subject 不能为空
    'subject-empty': [2, 'never'],
    // type 不能为空
    'type-empty': [2, 'never'],
    // subject 不要以句号结尾
    'subject-full-stop': [2, 'never', '.'],
    // type 必须小写
    'type-case': [2, 'always', 'lower-case'],
    // header 最大长度 100 字符
    'header-max-length': [2, 'always', 100],
  },
  prompt: {
    messages: {
      type: '选择提交类型:',
      subject: '简短描述 (必填):',
      body: '详细描述 (可选，按回车跳过):',
      breaking: '列出不兼容变更 (可选，按回车跳过):',
      footer: '关联的 Issue (可选，例如 #31, #34):',
      confirmCommit: '确认提交?',
    },
    types: [
      { value: 'feat',     name: 'feat:     新功能' },
      { value: 'fix',      name: 'fix:      修复 Bug' },
      { value: 'docs',     name: 'docs:     文档变更' },
      { value: 'style',    name: 'style:    代码格式（不影响功能）' },
      { value: 'refactor', name: 'refactor: 重构' },
      { value: 'perf',     name: 'perf:     性能优化' },
      { value: 'test',     name: 'test:     添加测试' },
      { value: 'build',    name: 'build:    构建/依赖变更' },
      { value: 'ci',       name: 'ci:       CI/CD 配置' },
      { value: 'chore',    name: 'chore:    其他杂项' },
      { value: 'revert',   name: 'revert:   回滚' },
    ],
  },
}
