# Modal Chọn Suất Chiếu - Booking Flow

## Tóm tắt thay đổi

Đã cập nhật flow đặt vé để có đầy đủ quy trình: **Chọn phim → Chọn rạp → Chọn suất chiếu**

## Các thay đổi đã thực hiện

### 1. Cập nhật `ShowtimesPage.vue`

**Thêm Cinema Selection Modal:**
```vue
<!-- Cinema Selection Modal -->
<CinemaSelectModal
  :visible="showCinemaModal"
  @close="showCinemaModal = false"
  @cinema-selected="handleCinemaSelection"
/>

<!-- Showtime Modal -->
<ShowtimeModal
  :visible="showShowtimeModal"
  :movie="selectedMovieForShowtime"
  :cinema="selectedCinema"
  @close="showShowtimeModal = false"
  @selectShowtime="handleShowtimeSelection"
/>
```

**Thêm logic xử lý:**
```javascript
// Cinema Modal
const showCinemaModal = ref(false);
const selectedCinema = ref(null);

function openCinemaModal(movie) {
  selectedMovieForShowtime.value = movie;
  showCinemaModal.value = true;
}

function handleCinemaSelection(cinema) {
  selectedCinema.value = cinema;
  showCinemaModal.value = false;
  showShowtimeModal.value = true;
}

function handleShowtimeSelection(showtimeData) {
  router.push({
    name: "Booking",
    query: {
      movieId: selectedMovieForShowtime.value.idPhim,
      cinemaId: selectedCinema.value.idRapChieu,
      scheduleId: showtimeData.id,
      date: showtimeData.date,
      time: showtimeData.time,
      cinema: selectedCinema.value.tenRapChieu,
    },
  });
}
```

### 2. Cập nhật `ShowtimeModal.vue`

**Nhận prop cinema:**
```javascript
const props = defineProps({
  movie: { type: Object, required: true },
  visible: { type: Boolean, default: false },
  cinema: { type: Object, required: true },
});
```

**Gọi API với movieId và cinemaId:**
```javascript
async function loadShowtimes() {
  const movieId = props.movie.idPhim || props.movie.id;
  const cinemaId = props.cinema.idRapChieu || props.cinema.id;
  
  console.log("🎬 Loading showtimes for:", {
    movieId,
    cinemaId,
    movieName: props.movie.tenPhim,
    cinemaName: props.cinema.tenRapChieu
  });

  const response = await getShowtimesByMovieAndCinema(movieId, cinemaId);
}
```

**Emit đúng dữ liệu:**
```javascript
function selectShowtime(showtime) {
  emit("selectShowtime", {
    id: showtime.id,
    movie: props.movie,
    cinema: props.cinema,
    date: selectedDate.value,
    time: showtime.time,
    // ... other data
  });
}
```

### 3. Cập nhật Service Layer

**Constants API (`src/constants/api.js`):**
```javascript
export const SUAT_CHIEU_ENDPOINTS = {
  GET_ALL: "/api/suat-chieu",
  GET_BY_ID: "/api/suat-chieu",
  GET_BY_MOVIE_CINEMA: "/api/suat-chieu/by-movie-cinema", // ✅ New
  ADD: "/api/suat-chieu",
  UPDATE: "/api/suat-chieu",
  DELETE: "/api/suat-chieu",
};
```

**Showtime Service (`src/services/showtimeService.js`):**
```javascript
import { SUAT_CHIEU_ENDPOINTS } from '../constants/api';

export const getShowtimesByMovieAndCinema = async (movieId, cinemaId) => {
  const response = await api.get(
    SUAT_CHIEU_ENDPOINTS.GET_BY_MOVIE_CINEMA,
    {
      params: { movieId, cinemaId },
    }
  );
  return response.data;
};
```

## Flow hoạt động

1. **User click "Đặt vé"** trên `ShowtimesPage`
2. **→ Mở `CinemaSelectModal`** để chọn rạp
3. **→ User chọn rạp** → Emit `cinema-selected`
4. **→ Đóng cinema modal, mở `ShowtimeModal`** với:
   - `movie`: phim đã chọn
   - `cinema`: rạp đã chọn
5. **→ `ShowtimeModal` gọi API** `/api/suat-chieu/by-movie-cinema?movieId=X&cinemaId=Y`
6. **→ Hiển thị danh sách suất chiếu** theo ngày
7. **→ User chọn suất chiếu** → Redirect đến trang booking với:
   - `movieId`, `cinemaId`, `scheduleId`
   - `date`, `time`, `cinema`

## API Expected Response

```json
{
  "success": true,
  "data": {
    "showtimes": [
      {
        "id": "schedule_id",
        "date": "2024-12-20",
        "time": "19:00",
        "endTime": "21:30",
        "availableSeats": 45,
        "totalSeats": 60,
        "soldOut": false
      }
    ],
    "availableDates": [
      {
        "value": "2024-12-20",
        "day": "20",
        "month": "T12",
        "weekday": "CN"
      }
    ]
  }
}
```

## Test Case

✅ **Trước**: Click "Đặt vé" → Hiển thị modal suất chiếu nhưng không có dữ liệu rạp  
✅ **Sau**: Click "Đặt vé" → Chọn rạp → Hiển thị suất chiếu cho phim & rạp cụ thể

---
**Ngày cập nhật**: ${new Date().toLocaleDateString('vi-VN')}  
**Status**: ✅ Hoàn thành
