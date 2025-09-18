/**
 * Test Employee API functions
 */

import {
    addEmployee,
    validateEmployeeData,
    formatEmployeeData,
    validateFormData,
    checkEmailExists,
    checkCCCDExists,
    checkPhoneExists
} from '../services/employeeService'

export async function testEmployeeAPI() {
    console.log('🧪 Testing Employee API...')

    // Test data
    const testFormData = {
        fullName: 'Nguyễn Văn Test',
        gender: 'Nam',
        phone: '0123456789',
        email: 'test@example.com',
        birthday: '1990-01-01',
        cccd: '123456789012',
        startDate: '2024-01-01',
        cinemaId: '1'
    }

    try {
        // Test 1: Format data
        console.log('📋 Test 1: Format employee data')
        const formattedData = formatEmployeeData(testFormData)
        console.log('✅ Formatted data:', formattedData)

        // Test 2: Validate form data
        console.log('📋 Test 2: Validate form data')
        const formValidation = validateFormData(testFormData)
        console.log('✅ Form validation:', formValidation)

        // Test 3: Check email exists
        console.log('📋 Test 3: Check email exists')
        try {
            const emailCheck = await checkEmailExists(testFormData.email)
            console.log('✅ Email check result:', emailCheck)
        } catch (error) {
            console.log('⚠️ Email check error (expected if not exists):', error.message)
        }

        // Test 4: Check CCCD exists
        console.log('📋 Test 4: Check CCCD exists')
        try {
            const cccdCheck = await checkCCCDExists(testFormData.cccd)
            console.log('✅ CCCD check result:', cccdCheck)
        } catch (error) {
            console.log('⚠️ CCCD check error (expected if not exists):', error.message)
        }

        // Test 5: Check phone exists
        console.log('📋 Test 5: Check phone exists')
        try {
            const phoneCheck = await checkPhoneExists(testFormData.phone)
            console.log('✅ Phone check result:', phoneCheck)
        } catch (error) {
            console.log('⚠️ Phone check error (expected if not exists):', error.message)
        }

        // Test 6: Validate employee data
        console.log('📋 Test 6: Validate employee data')
        const employeeValidation = await validateEmployeeData(formattedData)
        console.log('✅ Employee validation:', employeeValidation)

        console.log('🎉 All tests completed!')

    } catch (error) {
        console.error('❌ Test failed:', error)
    }
}

export async function testAddEmployee() {
    console.log('🧪 Testing Add Employee with real data...')

    // Test data that matches the form
    const testFormData = {
        fullName: 'Nguyễn Văn Test',
        gender: 'Nam',
        phone: '0123456789',
        email: 'test' + Date.now() + '@example.com', // Unique email
        birthday: '1990-01-01',
        cccd: '123456789' + Math.floor(Math.random() * 1000), // Unique CCCD
        startDate: '2024-12-01',
        cinemaId: '1'
    }

    try {
        console.log('📝 Test form data:', testFormData)

        // Format data
        const formattedData = formatEmployeeData(testFormData)
        console.log('📋 Formatted data:', formattedData)

        // Try to add employee
        const result = await addEmployee(formattedData)
        console.log('✅ Add employee result:', result)

    } catch (error) {
        console.error('❌ Test add employee failed:', error)
        console.error('❌ Error response:', error.response?.data)
    }
}

// Auto-run test if in browser
if (typeof window !== 'undefined') {
    console.log('🚀 Auto-running employee API test...')
    // Uncomment to auto-run
    // testEmployeeAPI()
}
