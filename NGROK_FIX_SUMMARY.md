# Fix Lỗi Ngrok 6024 - Ngrok Browser Warning

## Vấn đề
- **Lỗi ngrok 6024**: Ngrok (free) chèn trang cảnh báo lần đầu truy cập
- **Triệu chứng**: Mở URL ngrok trực tiếp trên thanh địa chỉ → OK, nhưng gọi từ FE (axios/fetch) → fail
- **Nguyên nhân**: Request từ FE không có cookie bypass ngrok warning → Ngrok trả về HTML thay vì JSON

## Giải pháp đã áp dụng

### 1. Thêm header `ngrok-skip-browser-warning` vào axios config

**File: `src/services/api.js`**
```javascript
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true", // Fix lỗi ngrok 6024
  },
  timeout: 10000,
});
```

### 2. Thêm header vào request interceptor

**File: `src/services/api.js`**
```javascript
api.interceptors.request.use(
  (config) => {
    // Đảm bảo header ngrok-skip-browser-warning luôn có
    config.headers["ngrok-skip-browser-warning"] = "true";
    
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      const { token } = JSON.parse(userInfo);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

### 3. Cấu hình axios defaults toàn cục

**File: `src/main.js`**
```javascript
// ✅ Cấu hình axios defaults
axios.defaults.headers.common["ngrok-skip-browser-warning"] = "true"; // Fix lỗi ngrok 6024
```

## Kết quả mong đợi

✅ **Trước**: FE gọi API → Ngrok trả về HTML warning → Lỗi parse JSON  
✅ **Sau**: FE gọi API với header → Ngrok skip warning → Backend trả về JSON bình thường

## Lưu ý

1. **Header này chỉ cần cho ngrok**: Khi deploy production sẽ không cần
2. **Giá trị header**: Có thể là bất kỳ giá trị nào, miễn có header
3. **CORS**: Đảm bảo backend có cấu hình CORS cho origin của FE
4. **Alternative**: Có thể dùng `credentials: "include"` nếu cần cookie-based auth

## Test

Sau khi áp dụng fix, test các chức năng:
- [ ] Login/Register
- [ ] Fetch movies từ API
- [ ] CRUD operations (thêm/sửa/xóa phim)
- [ ] Upload images
- [ ] Dashboard statistics

---
**Ngày sửa**: ${new Date().toLocaleDateString('vi-VN')}  
**Status**: ✅ Đã fix
