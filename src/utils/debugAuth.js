/**
 * Debug utility for authentication issues
 */

export function debugAuth() {
  console.log('🔍 Debug Authentication Status:')

  // Check localStorage
  const isLoggedIn = localStorage.getItem('isLoggedIn')
  const userInfo = localStorage.getItem('userInfo')

  console.log('📱 isLoggedIn:', isLoggedIn)
  console.log('👤 userInfo:', userInfo)

  if (userInfo) {
    try {
      const parsed = JSON.parse(userInfo)
      console.log('🔑 Parsed userInfo:', parsed)
      console.log('🎫 accessToken:', parsed.accessToken ? 'Present' : 'Missing')
      console.log('🎫 token:', parsed.token ? 'Present' : 'Missing')
      console.log('👑 role:', parsed.role)
      console.log('🆔 userId:', parsed.userId)
    } catch (error) {
      console.error('❌ Error parsing userInfo:', error)
    }
  }

  // Check current URL
  console.log('🌐 Current URL:', window.location.href)

  // Check if we're in admin area
  const isAdminArea = window.location.pathname.startsWith('/admin')
  console.log('🏢 In admin area:', isAdminArea)

  return {
    isLoggedIn: isLoggedIn === 'true',
    hasUserInfo: !!userInfo,
    isAdminArea
  }
}

export function testAPI() {
  console.log('🧪 Testing API connection...')

  // Test basic API call
  fetch('http://localhost:8080/api/health')
    .then(response => {
      console.log('✅ API Health Check:', response.status)
      return response.json()
    })
    .then(data => {
      console.log('📊 API Response:', data)
    })
    .catch(error => {
      console.error('❌ API Health Check Failed:', error)
    })
}

export function testAuthAPI() {
  console.log('🔐 Testing Auth API...')

  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  const token = userInfo.accessToken || userInfo.token

  if (!token) {
    console.error('❌ No token found!')
    return
  }

  fetch('http://localhost:8080/api/auth/me', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
    .then(response => {
      console.log('🔐 Auth API Status:', response.status)
      if (response.ok) {
        return response.json()
      } else {
        throw new Error(`HTTP ${response.status}`)
      }
    })
    .then(data => {
      console.log('👤 User Info from API:', data)
    })
    .catch(error => {
      console.error('❌ Auth API Failed:', error)
    })
}

// Auto-run debug on import
if (typeof window !== 'undefined') {
  console.log('🚀 Auto-running auth debug...')
  debugAuth()
}

