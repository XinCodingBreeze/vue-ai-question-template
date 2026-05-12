import axios from 'axios'
import { ElMessage } from 'element-plus'
// 根据环境变量区分不同模式
if (import.meta.env.VITE_APP_BASE_API) {
  // 根据环境变量设置基础 API 路径
  axios.defaults.baseURL = import.meta.env.VITE_APP_BASE_API
}
const service = axios.create({
  baseURL: 'https://shuzhicloud.nyag.com.cn:8443/api',
  timeout: 30000,
})

service.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    const message = error.response?.data?.msg || error.message || '请求失败'
    ElMessage.error(message)
    return Promise.reject(error)
  },
)

export default service
