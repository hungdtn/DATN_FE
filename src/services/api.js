import axios from 'axios'

// Cấu hình axios với base URL
const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000 // 10 giây timeout
})

// Quản lý làm mới token để tránh gọi trùng lặp
let isRefreshing = false
let pendingRequestsQueue = []

function getStoredAuth() {
  try {
    const raw = localStorage.getItem('userInfo')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function storeAuth(next) {
  if (!next) return
  localStorage.setItem('userInfo', JSON.stringify(next))
}

// Request interceptor - thêm accessToken vào header nếu có
api.interceptors.request.use(
  (config) => {
    const auth = getStoredAuth()
    const accessToken = auth?.accessToken || auth?.token // fallback cho dữ liệu cũ
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - tự động refresh access token khi 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const url = error?.config?.url
    const status = error?.response?.status
    const data = error?.response?.data
    console.error('API Error:', url, status, data)
    const originalRequest = error.config

    // Chỉ xử lý refresh khi là 401 và chưa thử refresh trước đó
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      const currentAuth = getStoredAuth()
      const refreshToken = currentAuth?.refreshToken

      if (!refreshToken) {
        localStorage.removeItem('isLoggedIn')
        localStorage.removeItem('userInfo')
        window.location.href = '/login'
        return Promise.reject(error)
      }

      // Nếu đang refresh, xếp hàng các request để đợi
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingRequestsQueue.push({ resolve, reject, originalRequest })
        })
      }

      try {
        isRefreshing = true
        const refreshResponse = await axios.post('http://localhost:8080/api/auth/refresh', { refreshToken })
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = refreshResponse.data || {}

        // Lưu lại token mới (token rotation)
        const nextAuth = {
          ...(currentAuth || {}),
          accessToken: newAccessToken,
          refreshToken: newRefreshToken || refreshToken
        }
        storeAuth(nextAuth)

        // Gán header và retry request cũ
        originalRequest.headers = originalRequest.headers || {}
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

        // Giải quyết các request đang đợi
        pendingRequestsQueue.forEach(({ resolve }) => {
          resolve(api(originalRequest))
        })
        pendingRequestsQueue = []

        return api(originalRequest)
      } catch (refreshErr) {
        // Refresh thất bại -> buộc đăng nhập lại
        localStorage.removeItem('isLoggedIn')
        localStorage.removeItem('userInfo')
        pendingRequestsQueue.forEach(({ reject }) => reject(refreshErr))
        pendingRequestsQueue = []
        window.location.href = '/login'
        return Promise.reject(refreshErr)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api
// API Base URL
export const API_BASE_URL = 'http://localhost:8080'

// Auth endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  LOGOUT: '/api/auth/logout',
  REFRESH_TOKEN: '/api/auth/refresh',
  SEND_OTP: '/api/auth/send-otp',
  VERIFY_OTP: '/api/auth/verify-otp'
}

// User endpoints
export const USER_ENDPOINTS = {
  GET_ALL: '/api/user/all',
  GET_BY_ID: '/api/user',
  ADD: '/api/user/add',
  UPDATE: '/api/user',
  DELETE: '/api/user'
}

// Movie endpoints
export const MOVIE_ENDPOINTS = {
  GET_ALL: '/api/phim',
  GET_BY_ID: '/api/phim',
  ADD: '/api/phim/add',
  UPDATE: '/api/phim',
  DELETE: '/api/phim'
}

// Phòng chiếu endpoints
export const PHONG_CHIEU_ENDPOINTS = {
  GET_ALL: '/api/phong_chieu',
  GET_BY_ID: '/api/phong_chieu',
  ADD: '/api/phong_chieu',
  UPDATE: '/api/phong_chieu',
  DELETE: '/api/phong_chieu'
}

// Rạp chiếu endpoints
export const RAP_CHIEU_ENDPOINTS = {
  GET_ALL: '/api/rap_chieu',
  GET_BY_ID: '/api/rap_chieu',
  ADD: '/api/rap_chieu',
  UPDATE: '/api/rap_chieu',
  DELETE: '/api/rap_chieu'
}

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500
}

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  STAFF: 'staff'
} 