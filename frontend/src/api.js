import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

export function getApiErrorMessage(error, fallback) {
  if (error?.response) {
    return error.response.data?.error || fallback
  }
  if (error?.request) {
    return 'Cannot reach the backend at http://localhost:8080. Make sure Spring Boot is running.'
  }
  return fallback
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
