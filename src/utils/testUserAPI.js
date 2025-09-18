// Test script để kiểm tra API User
import { fetchUsers } from '../services/userService'
import api from '../services/api'

export async function testUserAPI() {
    console.log('🧪 Testing User API...')

    try {
        const response = await fetchUsers()
        console.log('✅ API Response:', response)
        console.log('✅ Data:', response.data)
        console.log('✅ Users count:', response.data?.length || 0)

        if (response.data && response.data.length > 0) {
            console.log('✅ Sample user:', response.data[0])
            console.log('✅ Sample user keys:', Object.keys(response.data[0]))
        }

        return response
    } catch (error) {
        console.error('❌ API Error:', error)
        console.error('❌ Error message:', error.message)
        console.error('❌ Error response:', error.response?.data)
        return null
    }
}

export async function testDirectAPI() {
    console.log('🧪 Testing Direct API call...')

    try {
        // Test trực tiếp với axios
        const response = await api.get('/api/user/all')
        console.log('✅ Direct API Response:', response)
        console.log('✅ Direct API Data:', response.data)

        if (response.data && response.data.length > 0) {
            console.log('✅ Direct Sample user:', response.data[0])
            console.log('✅ Direct Sample user keys:', Object.keys(response.data[0]))
        }

        return response
    } catch (error) {
        console.error('❌ Direct API Error:', error)
        console.error('❌ Direct Error message:', error.message)
        console.error('❌ Direct Error response:', error.response?.data)
        return null
    }
}

// Chạy test nếu được gọi trực tiếp
if (typeof window !== 'undefined') {
    window.testUserAPI = testUserAPI
    window.testDirectAPI = testDirectAPI
}
