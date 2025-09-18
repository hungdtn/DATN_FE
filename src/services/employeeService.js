import api from './api'

/**
 * Employee Service - Handles all employee-related API calls
 */

// ==================== EMPLOYEE CRUD OPERATIONS ====================

/**
 * Add new employee
 * @param {Object} employeeData - Employee data
 */
export async function addEmployee(employeeData) {
  try {
    console.log('📤 Sending employee data to API:', employeeData)
    console.log('📤 Data type check:', {
      tenNhanVien: typeof employeeData.tenNhanVien,
      email: typeof employeeData.email,
      soDienThoai: typeof employeeData.soDienThoai,
      ngaySinh: typeof employeeData.ngaySinh,
      gioiTinh: typeof employeeData.gioiTinh,
      cccd: typeof employeeData.cccd,
      ngayVaoLam: typeof employeeData.ngayVaoLam,
      idRapChieu: typeof employeeData.idRapChieu,
      chucVu: typeof employeeData.chucVu
    })

    const response = await api.post('/api/employees/addEmployee', employeeData)
    console.log('✅ Add employee success:', response.data)
    return response.data
  } catch (error) {
    console.error('❌ Add employee failed:', error)
    console.error('❌ Error details:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    })
    throw error
  }
}

/**
 * Get all employees
 * @param {Object} filters - Filter options
 */
export async function getEmployees(filters = {}) {
  try {
    const response = await api.get('/api/employees', {
      params: filters
    })
    return response.data
  } catch (error) {
    console.error('❌ Get employees failed:', error)
    throw error
  }
}

/**
 * Get employee by ID
 * @param {number} employeeId - Employee ID
 */
export async function getEmployeeById(employeeId) {
  try {
    const response = await api.get(`/api/employees/${employeeId}`)
    return response.data
  } catch (error) {
    console.error('❌ Get employee by ID failed:', error)
    throw error
  }
}

/**
 * Update employee
 * @param {number} employeeId - Employee ID
 * @param {Object} employeeData - Updated employee data
 */
export async function updateEmployee(employeeId, employeeData) {
  try {
    const response = await api.put(`/api/employees/${employeeId}`, employeeData)
    return response.data
  } catch (error) {
    console.error('❌ Update employee failed:', error)
    throw error
  }
}

/**
 * Delete employee
 * @param {number} employeeId - Employee ID
 */
export async function deleteEmployee(employeeId) {
  try {
    const response = await api.delete(`/api/employees/${employeeId}`)
    return response.data
  } catch (error) {
    console.error('❌ Delete employee failed:', error)
    throw error
  }
}

// ==================== VALIDATION OPERATIONS ====================

/**
 * Check if email already exists
 * @param {string} email - Email to check
 */
export async function checkEmailExists(email) {
  try {
    const response = await api.get(`/api/employees/check-email?email=${email}`)
    return response.data
  } catch (error) {
    console.error('❌ Check email exists failed:', error)
    throw error
  }
}

/**
 * Check if CCCD already exists
 * @param {string} cccd - CCCD to check
 */
export async function checkCCCDExists(cccd) {
  try {
    const response = await api.get(`/api/employees/check-cccd?cccd=${cccd}`)
    return response.data
  } catch (error) {
    console.error('❌ Check CCCD exists failed:', error)
    throw error
  }
}

/**
 * Check if phone number already exists
 * @param {string} phone - Phone number to check
 */
export async function checkPhoneExists(phone) {
  try {
    const response = await api.get(`/api/employees/check-sdt?soDienThoai=${phone}`)
    return response.data
  } catch (error) {
    console.error('❌ Check phone exists failed:', error)
    throw error
  }
}

// ==================== BULK VALIDATION ====================

/**
 * Validate all employee data before adding
 * @param {Object} employeeData - Employee data to validate
 */
export async function validateEmployeeData(employeeData) {
  const errors = []

  try {
    // Check email
    if (employeeData.email) {
      const emailExists = await checkEmailExists(employeeData.email)
      if (emailExists) {
        errors.push('Email đã tồn tại')
      }
    }

    // Check CCCD
    if (employeeData.cccd) {
      const cccdExists = await checkCCCDExists(employeeData.cccd)
      if (cccdExists) {
        errors.push('CCCD đã tồn tại')
      }
    }

    // Check phone
    if (employeeData.soDienThoai) {
      const phoneExists = await checkPhoneExists(employeeData.soDienThoai)
      if (phoneExists) {
        errors.push('Số điện thoại đã tồn tại')
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  } catch (error) {
    console.error('❌ Validate employee data failed:', error)
    return {
      isValid: false,
      errors: ['Lỗi khi kiểm tra dữ liệu']
    }
  }
}

// ==================== EMPLOYEE STATISTICS ====================

/**
 * Get employee statistics
 */
export async function getEmployeeStats() {
  try {
    const response = await api.get('/api/employees/stats')
    return response.data
  } catch (error) {
    console.error('❌ Get employee stats failed:', error)
    throw error
  }
}

/**
 * Get employees by cinema
 * @param {number} cinemaId - Cinema ID
 */
export async function getEmployeesByCinema(cinemaId) {
  try {
    const response = await api.get(`/api/employees/cinema/${cinemaId}`)
    return response.data
  } catch (error) {
    console.error('❌ Get employees by cinema failed:', error)
    throw error
  }
}

// ==================== UTILITY FUNCTIONS ====================

/**
 * Format employee data for API
 * @param {Object} formData - Form data
 */
export function formatEmployeeData(formData) {
  return {
    tenNhanVien: formData.fullName,  // Backend expects 'tenNhanVien'
    email: formData.email,
    soDienThoai: formData.phone,
    ngaySinh: formData.birthday, // yyyy-MM-dd
    gioiTinh: formData.gender,   // Nam/Nu/Khac
    cccd: formData.cccd,
    ngayVaoLam: formData.startDate, // yyyy-MM-dd
    idRapChieu: Number(formData.cinemaId),
    chucVu: formData.position    // Thêm chức vụ
  }
}

/**
 * Validate form data
 * @param {Object} formData - Form data to validate
 */
export function validateFormData(formData) {
  const errors = {}

  // Required fields
  if (!formData.fullName?.trim()) {
    errors.fullName = 'Vui lòng nhập họ và tên!'
  }

  if (!formData.gender) {
    errors.gender = 'Vui lòng chọn giới tính!'
  }

  if (!formData.phone?.trim()) {
    errors.phone = 'Vui lòng nhập số điện thoại!'
  } else if (!/^[0-9]{10,11}$/.test(formData.phone.replace(/\s/g, ''))) {
    errors.phone = 'Số điện thoại không hợp lệ!'
  }

  if (!formData.email?.trim()) {
    errors.email = 'Vui lòng nhập email!'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = 'Email không hợp lệ!'
  }

  if (!formData.birthday) {
    errors.birthday = 'Vui lòng chọn ngày sinh!'
  } else {
    const birthDate = new Date(formData.birthday)
    const today = new Date()
    const age = today.getFullYear() - birthDate.getFullYear()

    if (age < 18 || age > 65) {
      errors.birthday = 'Tuổi phải từ 18 đến 65!'
    }
  }

  if (!formData.cccd?.trim()) {
    errors.cccd = 'Vui lòng nhập CCCD!'
  } else if (!/^[0-9]{12}$/.test(formData.cccd.replace(/\s/g, ''))) {
    errors.cccd = 'CCCD phải có 12 chữ số!'
  }

  if (!formData.startDate) {
    errors.startDate = 'Vui lòng chọn ngày vào làm!'
  } else {
    const startDate = new Date(formData.startDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    startDate.setHours(0, 0, 0, 0)

    if (startDate < today) {
      errors.startDate = 'Ngày vào làm phải từ hôm nay trở đi!'
    }
  }

  if (!formData.cinemaId) {
    errors.cinemaId = 'Vui lòng chọn rạp chiếu!'
  }

  if (!formData.position) {
    errors.position = 'Vui lòng chọn chức vụ!'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

