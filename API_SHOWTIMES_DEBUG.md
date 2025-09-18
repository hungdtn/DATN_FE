# API Endpoint Testing cho Suất Chiếu

## Vấn đề hiện tại
Backend có route pattern `/api/suat-chieu/{id}` và hiểu nhầm `by-movie-cinema` là một ID integer.

## Các endpoint có thể thử:

### 1. Query parameters (đang thử)
```
GET /api/suat-chieu?movieId=1&cinemaId=2
```

### 2. Alternative paths:
```
GET /api/suat-chieu/search?movieId=1&cinemaId=2
GET /api/suat-chieu/filter?movieId=1&cinemaId=2  
GET /api/suatchieu/movie/1/cinema/2
GET /api/schedule/movie/1/cinema/2
```

### 3. POST với body:
```
POST /api/suat-chieu/search
{
  "movieId": 1,
  "cinemaId": 2
}
```

## Tạm thời sử dụng mock data
Để frontend có thể test được flow, service sẽ:
1. Thử gọi API thật
2. Nếu fail → Trả về mock data để test UI

## Mock data structure:
```json
{
  "success": true,
  "data": {
    "showtimes": [
      {
        "id": "1",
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

## Next steps:
1. Test với mock data trước
2. Hỏi backend dev về endpoint đúng
3. Cập nhật service khi có API thật
