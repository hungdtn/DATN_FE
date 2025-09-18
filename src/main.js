import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import axios from 'axios'
import './style.css'
import './assets/global-fonts.css'

// ✅ Set baseURL
axios.defaults.baseURL = 'http://localhost:8080'

// ✅ Gán sẵn token nếu có (accessToken mới)
try {
    const userInfoRaw = localStorage.getItem('userInfo')
    const userInfo = userInfoRaw ? JSON.parse(userInfoRaw) : null
    const token = userInfo?.accessToken || userInfo?.token
    if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
} catch { }

const app = createApp(App)
app.use(router)
app.mount('#app')