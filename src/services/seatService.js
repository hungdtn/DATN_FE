import api from './api'

async function fetchAllPaged(basePath) {
  const pageSize = 1000
  let page = 0
  const all = []
  for (let safety = 0; safety < 100; safety++) {
    const url = `${basePath}?page=${page}&size=${pageSize}`
    const res = await api.get(url)
    const body = res?.data
    const content = Array.isArray(body?.content) ? body.content : Array.isArray(body) ? body : []
    if (!content.length) break
    all.push(...content)
    if (body && (body.last === true || (typeof body.totalPages === 'number' && page + 1 >= body.totalPages))) {
      break
    }
    if (content.length < pageSize) break
    page++
  }
  return all
}

// Trả về { data: Seat[] } bất kể BE trả dạng nào
export async function fetchSeats() {
  const pagedBases = ['/api/ghengoi', '/api/seat']
  for (const base of pagedBases) {
    try {
      const items = await fetchAllPaged(base)
      if (items.length) return { data: items }
    } catch { }
  }

  const candidates = [
    '/api/ghengoi?size=30000',
    '/api/ghengoi/all',
    '/api/seat?size=30000',
    '/api/seat/all'
  ]
  for (const url of candidates) {
    try {
      const res = await api.get(url)
      const body = res?.data
      const items = Array.isArray(body) ? body : Array.isArray(body?.content) ? body.content : null
      if (items) return { data: items }
    } catch { }
  }

  throw new Error('Không thể tải danh sách ghế. Vui lòng kiểm tra API BE.')
}

export function createSeat(data) {
  // Ưu tiên ghengoi, fallback seat
  return api.post('/api/ghengoi', data).catch(() => api.post('/api/seat', data))
}

export function updateSeat(id, seatData) {
  return api.put(`/api/ghengoi/${id}`, seatData).catch(() => api.put(`/api/seat/${id}`, seatData))
}

export function deleteSeat(id) {
  return api.delete(`/api/ghengoi/${id}`).catch(() => api.delete(`/api/seat/${id}`))
}