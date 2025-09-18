# Hướng dẫn sử dụng API chuẩn hóa

## Đã cập nhật các files sau:
- src/pages/admin/AdminAddEmployee.vue
- src/pages/BillPage.vue
- src/components/RoomForm.vue
- src/components/AddMovieModal.vue
- src/components/MovieDetailModal.vue
- src/services/showtimeService.js
- src/services/seatService.js
- src/services/scheduleService.js
- src/services/roomService.js
- src/services/invoiceService.js
- src/services/cinemaService.js

## Cách sử dụng API mới:

### 1. Import API
```javascript
import api from '@/services/api';
import { MOVIE_ENDPOINTS, USER_ENDPOINTS } from '@/services/api';
```

### 2. Sử dụng API calls
```javascript
// Thay vì:
// axios.get(`${BASE_URL}/api/phim`)

// Sử dụng:
api.get(MOVIE_ENDPOINTS.GET_ALL)
```

### 3. Lợi ích:
- ✅ Tự động thêm token authentication
- ✅ Xử lý lỗi 401 tự động
- ✅ Dễ thay đổi môi trường
- ✅ Quản lý endpoints tập trung
- ✅ Interceptors chung

## Thay đổi môi trường:
Chỉ cần sửa file `src/constants/api.js`:
```javascript
export const BASE_URL = "https://your-new-api-url.com";
```
