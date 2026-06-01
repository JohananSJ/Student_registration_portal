document.addEventListener('DOMContentLoaded', () => {
  // Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');
  const html = document.documentElement;
  // Load saved theme
  const savedTheme = localStorage.getItem('theme') || 'dark';
  html.setAttribute('data-theme', savedTheme);
  themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });
  // State Management
  let students = JSON.parse(localStorage.getItem('students')) || [];
  let currentAvatarBase64 = '';
  // Form Fields & Validation Selectors
  const form = document.getElementById('registration-form');
  const fields = {
    fullname: document.getElementById('fullname'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    dob: document.getElementById('dob'),
    major: document.getElementById('major'),
    password: document.getElementById('password'),
    confirmPassword: document.getElementById('confirm-password')
  };
  // Upload Zone Selector
  const uploadZone = document.getElementById('upload-zone');
  const avatarInput = document.getElementById('avatar');
  const uploadPlaceholder = document.getElementById('upload-placeholder');
  const previewContainer = document.getElementById('avatar-preview-container');
  const previewImg = document.getElementById('avatar-preview');
  const removePreviewBtn = document.getElementById('remove-preview-btn');
  // Stats & Table Selectors
  const statTotal = document.getElementById('stat-total');
  const statCS = document.getElementById('stat-cs');
  const enrollBadge = document.getElementById('enroll-badge');
  const recentLogList = document.getElementById('recent-log-list');
  const directoryTbody = document.getElementById('directory-tbody');
  const btnClearDb = document.getElementById('btn-clear-db');
  const btnExportCsv = document.getElementById('btn-export-csv');
  // Regex rules
  const nameRegex = /^[a-zA-Z]{2,}(?:\s[a-zA-Z]{2,})+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/;
  // Handle Drag & Drop / Image Select
  ['dragenter', 'dragover'].forEach(eventName => {
    uploadZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      uploadZone.classList.add('dragover');
    }, false);
  });
  ['dragleave', 'drop'].forEach(eventName => {
    uploadZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      uploadZone.classList.remove('dragover');
    }, false);
  });
  uploadZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length) {
      handleImage(files[0]);
    }
  });
  avatarInput.addEventListener('change', (e) => {
    const files = e.target.files;
    if (files.length) {
      handleImage(files[0]);
    }
  });
  removePreviewBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
    clearAvatar();
  });
  function handleImage(file) {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert('File size exceeds 2MB limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      currentAvatarBase64 = e.target.result;
      previewImg.src = currentAvatarBase64;
      uploadPlaceholder.style.display = 'none';
      previewContainer.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
  function clearAvatar() {
    currentAvatarBase64 = '';
    avatarInput.value = '';
    previewImg.src = '';
    previewContainer.style.display = 'none';
    uploadPlaceholder.style.display = 'flex';
  }
  // Real-time Input validation logic
  function showValidation(field, isValid) {
    const group = field.closest('.form-group');
    if (isValid) {
      group.classList.remove('invalid');
      group.classList.add('valid');
    } else {
      group.classList.remove('valid');
      group.classList.add('invalid');
    }
  }
  function validateFullName() {
    const val = fields.fullname.value.trim();
    const isValid = nameRegex.test(val);
    showValidation(fields.fullname, isValid);
    return isValid;
  }
  function validateEmail() {
    const val = fields.email.value.trim();
    const isValid = emailRegex.test(val);
    showValidation(fields.email, isValid);
    return isValid;
  }
  function validatePhone() {
    const val = fields.phone.value.trim();
    const cleanNum = val.replace(/\D/g, '');
    const isValid = phoneRegex.test(val) && (cleanNum.length === 10 || cleanNum.length === 11);
    showValidation(fields.phone, isValid);
    return isValid;
  }
  function validateDOB() {
    const val = fields.dob.value;
    if (!val) {
      showValidation(fields.dob, false);
      return false;
    }
    const dobDate = new Date(val);
    const today = new Date();
    let age = today.getFullYear() - dobDate.getFullYear();
    const m = today.getMonth() - dobDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) {
      age--;
    }
    const isValid = age >= 16 && age <= 100;
    showValidation(fields.dob, isValid);
    return isValid;
  }
  function validateMajor() {
    const isValid = fields.major.value !== '';
    showValidation(fields.major, isValid);
    return isValid;
  }
  function checkPasswordStrength() {
    const password = fields.password.value;
    const strengthMeter = document.getElementById('strength-meter');
    const strengthLabel = document.getElementById('strength-label');
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    let strength = 'Weak';
    let color = '#ef4444'; // Red
    let width = '20%';
    if (score >= 5) {
      strength = 'Strong & Secure';
      color = '#10b981'; // Green
      width = '100%';
    } else if (score >= 3) {
      strength = 'Medium';
      color = '#f59e0b'; // Amber
      width = '60%';
    } else if (score > 0) {
      strength = 'Weak';
      color = '#ef4444'; // Red
      width = '30%';
    } else {
      strength = 'Unentered';
      color = 'transparent';
      width = '0%';
    }
    strengthMeter.style.width = width;
    strengthMeter.style.backgroundColor = color;
    strengthLabel.textContent = `Strength: ${strength}`;
    strengthLabel.style.color = color === 'transparent' ? 'var(--text-secondary)' : color;
    const isValid = score >= 4 && password.length >= 8;
    showValidation(fields.password, isValid);
    return isValid;
  }
  function validateConfirmPassword() {
    const pass = fields.password.value;
    const confirmPass = fields.confirmPassword.value;
    const isValid = pass === confirmPass && confirmPass !== '';
    showValidation(fields.confirmPassword, isValid);
    return isValid;
  }
  // Setup Event Listeners for Input Elements
  fields.fullname.addEventListener('input', validateFullName);
  fields.email.addEventListener('input', validateEmail);
  fields.phone.addEventListener('input', validatePhone);
  fields.dob.addEventListener('change', validateDOB);
  fields.major.addEventListener('change', validateMajor);
  fields.password.addEventListener('input', () => {
    checkPasswordStrength();
    if (fields.confirmPassword.value) {
      validateConfirmPassword();
    }
  });
  fields.confirmPassword.addEventListener('input', validateConfirmPassword);
  // Form Submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const isNameValid = validateFullName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isDobValid = validateDOB();
    const isMajorValid = validateMajor();
    const isPassValid = checkPasswordStrength();
    const isConfirmValid = validateConfirmPassword();
    if (isNameValid && isEmailValid && isPhoneValid && isDobValid && isMajorValid && isPassValid && isConfirmValid) {
      // Assemble new student record
      const newStudent = {
        id: Date.now().toString(),
        name: fields.fullname.value.trim(),
        email: fields.email.value.trim(),
        phone: fields.phone.value.trim(),
        dob: fields.dob.value,
        major: fields.major.value,
        avatar: currentAvatarBase64 || null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      students.unshift(newStudent);
      saveStudents();
      updateUI();
      form.reset();
      clearAvatar();
      
      // Reset validation styles
      Object.values(fields).forEach(field => {
        field.closest('.form-group').classList.remove('valid', 'invalid');
      });
      document.getElementById('strength-meter').style.width = '0%';
      document.getElementById('strength-label').textContent = 'Strength: Unentered';
      document.getElementById('strength-label').style.color = 'var(--text-secondary)';
      showToast(`Registered ${newStudent.name} successfully!`);
    } else {
      // Trigger animations / scroll to first error
      const firstInvalid = document.querySelector('.form-group.invalid');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });
  // Database Save and Render UI functions
  function saveStudents() {
    localStorage.setItem('students', JSON.stringify(students));
  }
  function updateUI() {
    // 1. Update stats metrics
    const total = students.length;
    const csCount = students.filter(s => s.major === 'Computer Science').length;
    statTotal.textContent = total;
    statCS.textContent = csCount;
    enrollBadge.textContent = `${total} Live`;
    // 2. Render sidebar recent log
    recentLogList.innerHTML = '';
    if (total === 0) {
      recentLogList.innerHTML = '<div class="empty-state">No students registered yet</div>';
    } else {
      students.slice(0, 4).forEach(s => {
        const initials = s.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        const avatarEl = s.avatar 
          ? `<img src="${s.avatar}" alt="${s.name}">` 
          : `<span>${initials}</span>`;
        recentLogList.innerHTML += `
          <div class="log-card">
            <div class="log-avatar">${avatarEl}</div>
            <div class="log-info">
              <span class="log-name">${s.name}</span>
              <span class="log-meta">${s.major} • Registered ${s.timestamp}</span>
            </div>
          </div>
        `;
      });
    }
    // 3. Populate main Directory Table
    directoryTbody.innerHTML = '';
    if (total === 0) {
      directoryTbody.innerHTML = `
        <tr>
          <td colspan="7" class="empty-state">Database is empty. Register a student above to populate database records.</td>
        </tr>
      `;
    } else {
      students.forEach(s => {
        const initials = s.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        const avatarEl = s.avatar 
          ? `<img src="${s.avatar}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1.5px solid var(--accent-color);">` 
          : `<div style="width: 32px; height: 32px; border-radius: 50%; background: var(--input-border); color: var(--accent-color); font-size: 0.8rem; font-weight:600; display:flex; align-items:center; justify-content:center; border: 1.5px solid var(--accent-color);">${initials}</div>`;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${avatarEl}</td>
          <td style="font-weight: 500; color: var(--text-primary);">${s.name}</td>
          <td>${s.email}</td>
          <td>${s.phone}</td>
          <td>${s.dob}</td>
          <td><span style="font-size:0.8rem; padding:0.2rem 0.5rem; border-radius:12px; background: rgba(212, 175, 55, 0.15); color: var(--accent-color); font-weight:500;">${s.major}</span></td>
          <td>
            <i class="fa-solid fa-trash action-icon delete" data-id="${s.id}" title="Delete Record"></i>
          </td>
        `;
        directoryTbody.appendChild(tr);
      });
      // Add delete record listener
      document.querySelectorAll('.action-icon.delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = e.target.getAttribute('data-id');
          deleteStudent(id);
        });
      });
    }
  }
  function deleteStudent(id) {
    const student = students.find(s => s.id === id);
    const name = student ? student.name : 'Student';
    students = students.filter(s => s.id !== id);
    saveStudents();
    updateUI();
    showToast(`Removed registration for ${name}`);
  }
  // Clear Database completely
  btnClearDb.addEventListener('click', () => {
    if (students.length === 0) return;
    if (confirm('Are you sure you want to clear the entire student registration directory database?')) {
      students = [];
      saveStudents();
      updateUI();
      showToast('Database wiped successfully.');
    }
  });
  // Export Table data to CSV file
  btnExportCsv.addEventListener('click', () => {
    if (students.length === 0) {
      alert('No data to export.');
      return;
    }
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Email,Phone,Date of Birth,Selected Major\r\n";
    students.forEach(s => {
      const row = [
        `"${s.name.replace(/"/g, '""')}"`,
        `"${s.email.replace(/"/g, '""')}"`,
        `"${s.phone.replace(/"/g, '""')}"`,
        `"${s.dob}"`,
        `"${s.major.replace(/"/g, '""')}"`
      ].join(",");
      csvContent += row + "\r\n";
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `student_directory_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Student Directory exported to CSV.');
  });
  // Toast Alerts
  function showToast(message) {
    const toast = document.getElementById('success-toast');
    const toastMsg = document.getElementById('toast-message');
    toastMsg.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }
  // Initial load
  updateUI();
});
