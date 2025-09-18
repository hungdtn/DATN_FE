import api from './api'

export function fetchRooms() {
  return api.get('/api/phong_chieu')
}

export function fetchTrashRooms() {
  return api.get('/api/phong_chieu/trash')
}

export function deleteRoom(id) {
  return api.delete(`/api/phong_chieu/${id}`)
}

export function softDeleteRoom(id) {
  return api.put(`/api/phong_chieu/${id}/soft-delete`)
}

export function restoreRoom(id) {
  return api.put(`/api/phong_chieu/${id}/restore`)
}

export function permanentlyDeleteRoom(id) {
  return api.delete(`/api/phong_chieu/${id}/permanent`)
}

export function createRoom(data) {
  console.log('🚀 Gọi API createRoom với data:', data)
  console.log('📡 URL:', '/api/phong_chieu')
  return api.post('/api/phong_chieu', data)
}

export function updateRoom(id, data) {
  console.log('🚀 Gọi API updateRoom với ID:', id, 'và data:', data)
  console.log('📡 URL:', `/api/phong_chieu/${id}`)
  return api.put(`/api/phong_chieu/${id}`, data)
}