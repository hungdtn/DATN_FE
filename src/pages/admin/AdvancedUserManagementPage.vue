<template>
  <div class="advanced-user-management-page">
    <AdminLayout>
      <template #header>
        <div class="page-header">
          <h1 class="page-title">
            <span class="icon">👥</span>
            Quản Lý Tài Khoản Nâng Cao
          </h1>
          <p class="page-subtitle">
            Hệ thống quản lý tài khoản với soft/hard delete, audit logging và RBAC
          </p>
        </div>
      </template>

      <template #content>
        <AdvancedUserManagement />
      </template>
    </AdminLayout>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import AdminLayout from '../../layout/AdminLayout.vue'
import AdvancedUserManagement from '../../components/AdvancedUserManagement.vue'
import { usePermissions } from '../../composables/usePermissions'

// Check permissions
const { canManageUsers, isAdmin } = usePermissions()

onMounted(() => {
  // Check if user has permission to access this page
  if (!canManageUsers.value && !isAdmin.value) {
    // Redirect to unauthorized page or show error
    console.warn('⚠️ User does not have permission to access advanced user management')
  }
})
</script>

<style scoped>
.advanced-user-management-page {
  min-height: 100vh;
  background: #f8f9fa;
}

.page-header {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.page-title {
  margin: 0 0 8px 0;
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-subtitle {
  margin: 0;
  color: #6c757d;
  font-size: 1rem;
}

.icon {
  font-size: 2rem;
}
</style>
