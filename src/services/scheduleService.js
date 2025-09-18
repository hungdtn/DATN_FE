import axios from 'axios'

export function fetchSchedules() {
  return axios.get('/api/suat-chieu')
}

export function deleteSchedule(id) {
  return axios.delete(`/api/suat-chieu/${id}`)
}

export function createSchedule(data) {
  return axios.post('/api/suat-chieu', data)
}

export function updateSchedule(id, data) {
  return axios.put(`/api/suat-chieu/${id}`, data)
}