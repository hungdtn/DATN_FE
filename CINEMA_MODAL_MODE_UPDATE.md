# CinemaSelectModal Mode Update

## Vấn đề

`CinemaSelectModal` được sử dụng ở nhiều nơi với mục đích khác nhau:
- **HomePage/MovieDetail**: Chọn rạp → Redirect đến booking
- **ShowtimesPage**: Chọn rạp → Mở modal suất chiếu

Trước đây tất cả đều emit `cinema-selected` và component cha tự xử lý, dẫn đến inconsistency.

## Giải pháp

### 1. Thêm prop `mode` vào CinemaSelectModal

```javascript
props: {
  visible: { type: Boolean, required: true },
  mode: {
    type: String,
    default: 'booking', // 'booking' hoặc 'showtime'
    validator: value => ['booking', 'showtime'].includes(value)
  },
},
emits: ["close", "cinema-selected", "showtime-flow"]
```

### 2. Logic xử lý theo mode

```javascript
const confirmSelection = () => {
  if (selectedCinemaId.value) {
    const selectedCinema = cinemas.value.find(
      (c) => c.idRapChieu === selectedCinemaId.value
    );
    if (selectedCinema) {
      console.log("🎬 Cinema selected, mode:", props.mode);
      
      if (props.mode === 'showtime') {
        // Cho flow showtime: emit event riêng để mở modal suất chiếu
        emit("showtime-flow", selectedCinema);
      } else {
        // Cho flow booking truyền thống: emit cinema-selected 
        emit("cinema-selected", selectedCinema);
      }
    }
  }
};
```

### 3. Cập nhật ShowtimesPage

```vue
<CinemaSelectModal
  :visible="showCinemaModal"
  mode="showtime"
  @close="showCinemaModal = false"
  @showtime-flow="handleCinemaSelection"
/>
```

### 4. Các component khác không đổi

- `HomePage.vue`: Không truyền mode → Dùng mặc định 'booking'
- `MovieDetailModal.vue`: Không truyền mode → Dùng mặc định 'booking'

## Flow hoạt động

### Mode 'booking' (mặc định)
1. User chọn rạp → Emit `cinema-selected`
2. Component cha xử lý redirect đến booking

### Mode 'showtime' 
1. User chọn rạp → Emit `showtime-flow`
2. ShowtimesPage nhận event → Đóng cinema modal → Mở showtime modal

## Backward Compatibility

✅ **Các component cũ** (HomePage, MovieDetail) vẫn hoạt động bình thường  
✅ **ShowtimesPage** mới có flow riêng với modal suất chiếu  
✅ **API không đổi** cho các component hiện tại  

## Test Cases

### HomePage
- Click "Đặt vé" → Chọn rạp → Redirect booking ✅

### MovieDetail  
- Click "Đặt vé" → Chọn rạp → Redirect booking ✅

### ShowtimesPage
- Click "Đặt vé" → Chọn rạp → Mở modal suất chiếu ✅

---
**Ngày cập nhật**: ${new Date().toLocaleDateString('vi-VN')}  
**Status**: ✅ Hoàn thành
