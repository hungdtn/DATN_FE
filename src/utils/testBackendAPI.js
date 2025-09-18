/**
 * Test Backend API endpoints directly
 */

export async function testBackendHealth() {
    console.log('🏥 Testing backend health...')

    try {
        const response = await fetch('http://localhost:8080/api/health')
        console.log('✅ Backend health status:', response.status)

        if (response.ok) {
            const data = await response.json()
            console.log('📊 Backend health data:', data)
        }
    } catch (error) {
        console.error('❌ Backend health check failed:', error)
    }
}

export async function testEmployeeEndpoint() {
    console.log('👥 Testing employee endpoint...')

    // Test data
    const testData = {
        hoTen: 'Test Employee',
        email: 'test' + Date.now() + '@example.com',
        soDienThoai: '0123456789',
        ngaySinh: '1990-01-01',
        gioiTinh: 'Nam',
        cccd: '123456789' + Math.floor(Math.random() * 1000),
        ngayVaoLam: '2024-12-01',
        idRapChieu: 1
    }

    try {
        console.log('📤 Sending test data:', testData)

        const response = await fetch('http://localhost:8080/api/employees/addEmployee', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify(testData)
        })

        console.log('📥 Response status:', response.status)
        console.log('📥 Response headers:', Object.fromEntries(response.headers.entries()))

        const responseText = await response.text()
        console.log('📥 Response text:', responseText)

        if (response.ok) {
            try {
                const data = JSON.parse(responseText)
                console.log('✅ Success response:', data)
            } catch (e) {
                console.log('⚠️ Response is not JSON:', responseText)
            }
        } else {
            console.error('❌ Error response:', responseText)
        }

    } catch (error) {
        console.error('❌ Test employee endpoint failed:', error)
    }
}

function getToken() {
    try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
        return userInfo.accessToken || userInfo.token || ''
    } catch {
        return ''
    }
}

export async function testAllEndpoints() {
    console.log('🧪 Testing all endpoints...')

    await testBackendHealth()
    await testEmployeeEndpoint()
}

// Auto-run if in browser
if (typeof window !== 'undefined') {
    console.log('🚀 Backend API test utilities loaded')
    // Uncomment to auto-run
    // testAllEndpoints()
}
