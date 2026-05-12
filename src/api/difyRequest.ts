import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'

const DIFY_BASE_URL = import.meta.env.VITE_DIFY_BASE_API || '/dev-dify-api'

const difyService = axios.create({
  baseURL: DIFY_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
difyService.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (import.meta.env.DEV) {
      // 开发环境：使用 API Key 直连 Dify
      const apiKey = import.meta.env.VITE_DIFY_API_KEY
      if (apiKey && !config.headers['Authorization']) {
        config.headers['Authorization'] = `Bearer ${apiKey}`
      }
    } else {
      // 生产环境：通过 nginx 反向代理路径访问
      config.baseURL = import.meta.env.VITE_DIFY_API_PATH || '/dify-api'
    }

    return config
  },
  (error) => {
    console.error('Dify请求错误:', error)
    return Promise.reject(error)
  },
)

// 响应拦截器
difyService.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('Dify响应错误:', error)
    let message = '请求失败'

    if (error.response) {
      const status = error.response.status
      const data = error.response.data
      const errorCode = data?.code

      switch (status) {
        case 400:
          switch (errorCode) {
            case 'invalid_param':
              message = '传入参数异常'
              break
            case 'app_unavailable':
              message = 'App配置不可用'
              break
            case 'provider_not_initialize':
              message = '无可用模型凭据配置'
              break
            case 'provider_quota_exceeded':
              message = '模型调用额度不足'
              break
            case 'model_currently_not_support':
              message = '当前模型不可用'
              break
            case 'completion_request_error':
              message = '文本生成失败'
              break
            default:
              message = data?.message || '请求参数错误'
          }
          break
        case 401:
          message = 'API密钥无效'
          break
        case 404:
          message = errorCode === 'conversation_not_exists' ? '对话不存在' : '资源不存在'
          break
        case 429:
          message = '请求过于频繁，请稍后再试'
          break
        case 500:
          message = '服务内部异常'
          break
        default:
          message = data?.message || '请求失败'
      }
    } else if (error.request) {
      message = '网络连接失败'
    }

    ElMessage.error(message)
    return Promise.reject(error)
  },
)

/**
 * 发送 Dify 请求的封装函数
 */
export function difyRequest<T = unknown>(config: AxiosRequestConfig): Promise<T> {
  return difyService(config) as Promise<T>
}

export default difyService
