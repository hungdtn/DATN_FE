<template>
    <div class="debug-panel">
        <h3>🔍 User Data Debug</h3>
        <div class="debug-info">
            <p><strong>Total Users:</strong> {{ users.length }}</p>
            <p><strong>Filtered Users:</strong> {{ filteredUsers.length }}</p>
            <p><strong>Active Users:</strong> {{ activeUsers }}</p>
            <p><strong>Admin Users:</strong> {{ adminUsers }}</p>
        </div>

        <div class="debug-table">
            <h4>Sample User Data (Mapped):</h4>
            <div v-for="(user, index) in users.slice(0, 3)" :key="user.idUserAccount" class="user-debug">
                <p><strong>User {{ index + 1 }}:</strong></p>
                <ul>
                    <li>ID: {{ user.idUserAccount }}</li>
                    <li>Username: "{{ user.tenDangNhap }}"</li>
                    <li>Role: "{{ user.vaiTro }}"</li>
                    <li>Status: "{{ user.trangThai }}"</li>
                    <li>Deleted: {{ user.daXoa }}</li>
                    <li>Email: "{{ user.email || 'N/A' }}"</li>
                    <li>Created: "{{ user.ngayTao || 'N/A' }}"</li>
                </ul>
            </div>
        </div>

        <div class="debug-raw" v-if="rawData">
            <h4>Raw API Response (first user):</h4>
            <pre>{{ JSON.stringify(rawData.data?.[0], null, 2) }}</pre>

            <h4>All Field Names:</h4>
            <div class="field-names">
                <span v-for="key in (rawData.data?.[0] ? Object.keys(rawData.data[0]) : [])" :key="key"
                    class="field-tag">
                    {{ key }}
                </span>
            </div>

            <h4>Field Values:</h4>
            <div class="field-values">
                <div v-for="(value, key) in (rawData.data?.[0] || {})" :key="key" class="field-item">
                    <strong>{{ key }}:</strong> {{ value }}
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
    users: {
        type: Array,
        default: () => []
    },
    rawData: {
        type: Object,
        default: null
    }
})

const filteredUsers = computed(() => {
    return props.users.filter(u => !u.daXoa)
})

const activeUsers = computed(() => {
    return props.users.filter(user =>
        user.trangThai === 'HOAT_DONG' || user.trangThai === 'Hoạt động'
    ).length
})

const adminUsers = computed(() => {
    return props.users.filter(user =>
        user.vaiTro === 'Admin' || user.vaiTro === 'Quản lý'
    ).length
})
</script>

<style scoped>
.debug-panel {
    background: #f8f9fa;
    border: 2px solid #dee2e6;
    border-radius: 8px;
    padding: 16px;
    margin: 16px 0;
    font-family: monospace;
    font-size: 14px;
}

.debug-info {
    margin-bottom: 16px;
}

.debug-info p {
    margin: 4px 0;
}

.debug-table {
    border-top: 1px solid #dee2e6;
    padding-top: 16px;
}

.debug-raw {
    border-top: 1px solid #dee2e6;
    padding-top: 16px;
    margin-top: 16px;
}

.debug-raw pre {
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    padding: 12px;
    font-size: 12px;
    max-height: 300px;
    overflow-y: auto;
    white-space: pre-wrap;
    word-break: break-word;
}

.field-names {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 8px 0;
}

.field-tag {
    background: #007bff;
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: bold;
}

.field-values {
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    padding: 12px;
    max-height: 200px;
    overflow-y: auto;
}

.field-item {
    margin: 4px 0;
    font-size: 14px;
}

.field-item strong {
    color: #007bff;
}

.user-debug {
    background: white;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    padding: 8px;
    margin: 8px 0;
}

.user-debug ul {
    margin: 4px 0;
    padding-left: 20px;
}

.user-debug li {
    margin: 2px 0;
}
</style>
