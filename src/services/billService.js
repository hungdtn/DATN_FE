import api from './api'

export function fetchBills() {
  return api.get('/api/bookings/history')
}
