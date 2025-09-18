import api from './api'

export function fetchInvoices() {
  // Đúng endpoint lấy danh sách hóa đơn
  return api.get('/api/pay')
}