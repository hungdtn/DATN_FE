<template>
    <div class="account-info-page">
        <div class="page-header">
            <h1>Thông tin tài khoản</h1>
            <p>Cập nhật hồ sơ cá nhân của bạn</p>
        </div>

        <div class="content-grid">
            <div class="card card-profile">
                <div class="avatar">{{ initials }}</div>
                <div class="name">{{ form.hoTen || form.tenDangNhap }}</div>
                <div class="username">@{{ form.tenDangNhap }}</div>
            </div>

            <form class="card card-form" @submit.prevent="onSubmit">
                <div class="form-row">
                    <div class="form-group">
                        <label>Họ tên</label>
                        <input v-model="form.hoTen" placeholder="Nhập họ tên" />
                    </div>
                    <div class="form-group">
                        <label>Email</label>
                        <input v-model="form.email" type="email" placeholder="example@email.com" />
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label>Số điện thoại</label>
                        <input v-model="form.soDienThoai" placeholder="Số điện thoại" />
                    </div>
                    <div class="form-group">
                        <label>Ngày sinh</label>
                        <input v-model="form.ngaySinh" type="date" />
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label>Giới tính</label>
                        <select v-model="form.gioiTinh">
                            <option value="NAM">Nam</option>
                            <option value="NU">Nữ</option>
                            <option value="KHAC">Khác</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Địa chỉ</label>
                        <input v-model="form.diaChi" placeholder="Địa chỉ" />
                    </div>
                </div>

                <div class="actions">
                    <router-link to="/change-password" class="link">Đổi mật khẩu?</router-link>
                    <button class="btn-primary" type="submit" :disabled="isSubmitting">
                        <span v-if="isSubmitting" class="spinner"></span>
                        Cập nhật
                    </button>
                </div>
            </form>
        </div>

        <transition name="toast-fade">
            <div v-if="toast.show" :class="['toast', toast.type]">{{ toast.message }}</div>
        </transition>
    </div>

</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { updateCurrentUser } from '../services/userService'

const form = ref({
    tenDangNhap: '',
    hoTen: '',
    email: '',
    soDienThoai: '',
    ngaySinh: '',
    gioiTinh: 'NAM',
    diaChi: ''
})

const isSubmitting = ref(false)
const toast = ref({ show: false, message: '', type: 'success' })

const initials = computed(() => {
    const name = form.value.hoTen || form.value.tenDangNhap || ''
    return name
        .split(' ')
        .filter(Boolean)
        .slice(-2)
        .map(p => p[0]?.toUpperCase?.() || '')
        .join('') || 'U'
})

function showToast(message, type = 'success') {
    toast.value = { show: true, message, type }
    setTimeout(() => (toast.value.show = false), 2500)
}

function loadFromLocal() {
    const raw = localStorage.getItem('userInfo')
    if (!raw) return
    try {
        const u = JSON.parse(raw)
        form.value.tenDangNhap = u.username || u.tenDangNhap || ''
        form.value.hoTen = u.hoTen || u.fullName || ''
        form.value.email = u.email || ''
        form.value.soDienThoai = u.soDienThoai || u.phone || ''
        form.value.ngaySinh = (u.ngaySinh || '').split('T')[0] || ''
        form.value.gioiTinh = u.gioiTinh || 'NAM'
        form.value.diaChi = u.diaChi || ''
    } catch { }
}

async function onSubmit() {
    isSubmitting.value = true
    try {
        // Map FE -> API dto
        const payload = {
            tenDangNhap: form.value.tenDangNhap,
            hoTen: form.value.hoTen,
            email: form.value.email,
            soDienThoai: form.value.soDienThoai,
            // giữ nguyên format yyyy-MM-dd
            ngaySinh: form.value.ngaySinh,
            gioiTinh: form.value.gioiTinh,
            diaChi: form.value.diaChi
        }
        const res = await updateCurrentUser(payload)
        showToast(res?.data?.message || 'Cập nhật hồ sơ thành công!', 'success')
        // Đồng bộ localStorage để F5 không mất dữ liệu
        const raw = localStorage.getItem('userInfo')
        let current = {}
        try { current = raw ? JSON.parse(raw) : {} } catch { }
        const updatedUser = res?.data?.user || {
            ...current,
            username: payload.tenDangNhap ?? current.username,
            tenDangNhap: payload.tenDangNhap ?? current.tenDangNhap,
            hoTen: payload.hoTen ?? current.hoTen,
            email: payload.email ?? current.email,
            soDienThoai: payload.soDienThoai ?? current.soDienThoai,
            ngaySinh: payload.ngaySinh ?? current.ngaySinh,
            gioiTinh: payload.gioiTinh ?? current.gioiTinh,
            diaChi: payload.diaChi ?? current.diaChi
        }
        localStorage.setItem('userInfo', JSON.stringify(updatedUser))
        loadFromLocal()
    } catch (e) {
        const msg = e?.response?.data?.message || 'Cập nhật thất bại!'
        showToast(msg, 'error')
    } finally {
        isSubmitting.value = false
    }
}

onMounted(() => {
    loadFromLocal()
})
</script>

<style scoped>
.account-info-page {
    padding: 24px;
}

.page-header h1 {
    margin: 0 0 6px;
    font-size: 24px;
    font-weight: 800;
    color: #1f2937;
}

.page-header p {
    margin: 0;
    color: #6b7280;
}

.content-grid {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 20px;
    margin-top: 18px;
}

.card {
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 10px 30px rgba(15, 23, 42, .06);
    padding: 24px;
}

.card-profile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
}

.avatar {
    width: 84px;
    height: 84px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 28px;
    color: #0ea5e9;
    background: linear-gradient(135deg, #e0f2fe, #f0f9ff);
}

.name {
    font-weight: 800;
    color: #111827;
}

.username {
    color: #6b7280;
    font-size: 13px;
}

.card-form .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 14px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.form-group label {
    font-weight: 700;
    color: #374151;
}

.form-group input,
.form-group select {
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    padding: 10px 12px;
    font-size: 14px;
    outline: none;
}

.form-group input:focus,
.form-group select:focus {
    border-color: #60a5fa;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 6px;
}

.link {
    color: #0ea5e9;
    font-weight: 700;
    text-decoration: none;
}

.btn-primary {
    background: linear-gradient(135deg, #2563eb, #38bdf8);
    color: #fff;
    border: none;
    padding: 10px 18px;
    border-radius: 10px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 10px 24px rgba(2, 132, 199, 0.2);
}

.btn-primary:disabled {
    opacity: .6;
    cursor: not-allowed;
}

.spinner {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 2px solid #e5e7eb;
    border-top-color: #fff;
    display: inline-block;
    margin-right: 8px;
    animation: spin 1s linear infinite;
    vertical-align: middle;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.toast {
    position: fixed;
    bottom: 28px;
    left: 50%;
    transform: translateX(-50%);
    background: #fff;
    padding: 12px 18px;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(15, 23, 42, .15);
    font-weight: 700;
}

.toast.success {
    border-left: 6px solid #22c55e;
}

.toast.error {
    border-left: 6px solid #ef4444;
    color: #b91c1c;
    background: #fff1f2;
}

.toast-fade-enter-active,
.toast-fade-leave-active {
    transition: opacity .25s;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
    opacity: 0;
}

@media (max-width: 900px) {
    .content-grid {
        grid-template-columns: 1fr;
    }
}
</style>
