import api from './api'
import { AUTH_ENDPOINTS, USER_ENDPOINTS } from '../constants/api'

export function fetchUsers() {
  return api.get(USER_ENDPOINTS.GET_ALL)
}

export function addUser(user) {
  return api.post(USER_ENDPOINTS.ADD, user)
}

export function loginUser(data) {
  return api.post(AUTH_ENDPOINTS.LOGIN, data)
}

export function registerUser(user) {
  return api.post(AUTH_ENDPOINTS.REGISTER, user)
}

// Quên mật khẩu: gửi email để nhận mật khẩu tạm
export function requestPasswordReset(email) {
  // BE: POST /api/auth/forgot-password { email }
  return api.post(`${AUTH_ENDPOINTS.BASE || '/api/auth'}/forgot-password`, { email })
}

// Thêm các API khác nếu cần
// Admin cập nhật user theo id
export async function updateUserByAdmin(id, user) {
  try {
    // Thử chuẩn REST: PUT /api/user/{id}
    return await api.put(`${USER_ENDPOINTS.UPDATE}/${id}`, user)
  } catch (error) {
    const status = error?.response?.status
    const message = error?.response?.data?.message || ''
    const methodNotSupported = status === 405 || /method\s*'PUT'\s*is\s*not\s*supported/i.test(message)

    if (methodNotSupported) {
      // Fallback 1: POST /api/user/update/{id}
      try {
        return await api.post(`${USER_ENDPOINTS.UPDATE}/update/${id}`, user)
      } catch (e1) {
        // Fallback 2: POST /api/user/update với id trong body
        return await api.post(`${USER_ENDPOINTS.UPDATE}/update`, { id, ...user })
      }
    }

    throw error
  }
}

// Current user tự cập nhật hồ sơ của mình
export function updateCurrentUser(user) {
  return api.put(`${USER_ENDPOINTS.UPDATE}/update-current-user`, user)
}

// Đổi mật khẩu cho current user
export function changePassword(data) {
  return api.post(`${USER_ENDPOINTS.UPDATE.replace('/api/user', '/api/user')}/change-password`, data)
}

// Admin reset mật khẩu cho user bất kỳ
export async function resetUserPassword(username) {
  try {
    // Ưu tiên: POST /api/user/{username}/reset-password (BE tự sinh mật khẩu)
    return await api.post(`${USER_ENDPOINTS.UPDATE}/${encodeURIComponent(username)}/reset-password`)
  } catch (error) {
    try {
      // Fallback 1: POST /api/user/reset-password/{username}
      return await api.post(`${USER_ENDPOINTS.UPDATE}/reset-password/${encodeURIComponent(username)}`)
    } catch (e1) {
      // Fallback 2: POST /api/user/reset-password với username trong body
      return await api.post(`${USER_ENDPOINTS.UPDATE}/reset-password`, { tenDangNhap: username })
    }
  }
}

// New endpoints aligned with provided backend (username-based)
export function lockUser(username) {
  return api.put(`${USER_ENDPOINTS.UPDATE}/${encodeURIComponent(username)}/lock`)
}

export function unlockUser(username) {
  return api.put(`${USER_ENDPOINTS.UPDATE}/${encodeURIComponent(username)}/unlock`)
}

export function softDeleteUserByUsername(username) {
  return api.delete(`${USER_ENDPOINTS.DELETE}/${encodeURIComponent(username)}`)
}

export function hardDeleteUserByUsername(username) {
  return api.delete(`${USER_ENDPOINTS.DELETE}/${encodeURIComponent(username)}/permanent`)
}

// Lấy danh sách user trong thùng rác (daXoa=true)
export function fetchTrashUsers() {
  // BE: GET /api/user/trash
  return api.get(`${USER_ENDPOINTS.GET_ALL.replace('/all', '')}/trash`)
}

// Khôi phục user từ thùng rác
export function restoreUserByUsername(username) {
  // BE: PUT /api/user/{username}/restore
  return api.put(`${USER_ENDPOINTS.UPDATE}/${encodeURIComponent(username)}/restore`)
}

// Admin update user theo username (PUT /api/user/{username})
export function updateUserByAdminUsername(username, payload) {
  return api.put(`${USER_ENDPOINTS.UPDATE}/${encodeURIComponent(username)}`, payload)
}

export function deleteUser(id) {
  return api.delete(`${USER_ENDPOINTS.DELETE}/${id}`)
}

export function getUserById(id) {
  return api.get(`${USER_ENDPOINTS.GET_BY_ID}/${id}`)
}

// API để logout
export function logoutUser() {
  return api.post(AUTH_ENDPOINTS.LOGOUT)
}