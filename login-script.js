const API_BASE_URL = 'https://edu-api.havirkesht.ir';
const CLIENT_ID = 'web-client';
const CLIENT_SECRET = 'secret-key';

// وقتی DOM لود شد
document.addEventListener('DOMContentLoaded', function() {
    initLoginPage();
    checkApiStatus();
});

// مقداردهی اولیه صفحه
function initLoginPage() {
    // نمایش/مخفی کردن رمز عبور
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    
    togglePassword.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    });
    
    // ارسال فرم لاگین
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', handleLogin);
    
    // فراموشی رمز عبور
    document.getElementById('forgotPassword').addEventListener('click', function(e) {
        e.preventDefault();
        showMessage('این قابلیت به زودی فعال خواهد شد', 'info');
    });
    
    // پشتیبانی
    document.getElementById('supportLink').addEventListener('click', function(e) {
        e.preventDefault();
        showMessage('شماره پشتیبانی: ۰۹۱۲۱۲۳۴۵۶۷', 'info');
    });
    
    // تنظیم اطلاعات تست در محیط توسعه
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        document.getElementById('username').value = 'test_user';
        document.getElementById('password').value = 'test123456';
    }
}

// بررسی وضعیت API
async function checkApiStatus() {
    const statusElement = document.getElementById('apiStatus');
    statusElement.textContent = 'در حال اتصال...';
    statusElement.className = 'status-indicator connecting';
    
    try {
        const response = await fetch(`${API_BASE_URL}/`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            statusElement.textContent = 'متصل ✓';
            statusElement.className = 'status-indicator connected';
        } else {
            statusElement.textContent = 'خطا در اتصال';
            statusElement.className = 'status-indicator error';
        }
    } catch (error) {
        statusElement.textContent = 'خطای شبکه';
        statusElement.className = 'status-indicator error';
        console.warn('خطا در بررسی وضعیت API:', error);
    }
}

// هندل کردن لاگین
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const loginBtn = document.getElementById('loginBtn');
    
    // اعتبارسنجی اولیه
    if (!username || !password) {
        showMessage('لطفاً نام کاربری و رمز عبور را وارد کنید', 'error');
        return;
    }
    
    // تنظیم حالت لودینگ
    setButtonLoading(loginBtn, true, 'در حال ورود...');
    
    try {
        // درخواست توکن
        const formData = new URLSearchParams();
        formData.append('grant_type', 'password');
        formData.append('username', username);
        formData.append('password', password);
        formData.append('scope', '');
        formData.append('client_id', CLIENT_ID);
        formData.append('client_secret', CLIENT_SECRET);
        
        const response = await fetch(`${API_BASE_URL}/token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Accept': 'application/json'
            },
            body: formData
        });
        
        // بررسی پاسخ
        if (!response.ok) {
            let errorMessage = 'خطا در ورود به سیستم';
            
            if (response.status === 400) {
                errorMessage = 'درخواست نامعتبر است';
            } else if (response.status === 401 || response.status === 403) {
                errorMessage = 'نام کاربری یا رمز عبور اشتباه است';
            } else if (response.status === 422) {
                errorMessage = 'اطلاعات وارد شده معتبر نیست';
            } else if (response.status >= 500) {
                errorMessage = 'خطای سرور. لطفاً بعداً تلاش کنید';
            }
            
            throw new Error(errorMessage);
        }
        
        const data = await response.json();
        
        // بررسی وجود توکن
        if (!data.access_token) {
            throw new Error('توکن احراز هویت دریافت نشد');
        }
        
        // ذخیره اطلاعات کاربر
        saveUserData(username, data);
        
        // نمایش موفقیت و هدایت
        showMessage('ورود موفق! در حال انتقال به پنل مدیریت...', 'success');
        
        // تست دسترسی API
        await testApiAccess(data.access_token);
        
        // تاخیر برای نمایش پیام موفقیت
        setTimeout(() => {
            window.location.href = 'main.html';
        }, 1500);
        
    } catch (error) {
        console.error('خطا در ورود:', error);
        showMessage(error.message, 'error');
        
        // اگر خطای 401 بود، اطلاعات ذخیره شده را پاک کن
        if (error.message.includes('اشتباه')) {
            clearUserData();
        }
        
    } finally {
        setButtonLoading(loginBtn, false, 'ورود به سیستم');
    }
}

// ذخیره اطلاعات کاربر
function saveUserData(username, tokenData) {
    localStorage.setItem('havirkesht_token', tokenData.access_token);
    
    if (tokenData.refresh_token) {
        localStorage.setItem('havirkesht_refresh_token', tokenData.refresh_token);
    }
    
    localStorage.setItem('havirkesht_username', username);
    localStorage.setItem('havirkesht_login_time', new Date().toISOString());
    localStorage.setItem('havirkesht_token_expiry', calculateTokenExpiry(tokenData));
}

// محاسبه زمان انقضای توکن
function calculateTokenExpiry(tokenData) {
    const now = new Date();
    const expiresIn = tokenData.expires_in || 3600; // پیش‌فرض 1 ساعت
    const expiryTime = now.getTime() + (expiresIn * 1000);
    return expiryTime.toString();
}

// پاک کردن اطلاعات کاربر
function clearUserData() {
    localStorage.removeItem('havirkesht_token');
    localStorage.removeItem('havirkesht_refresh_token');
    localStorage.removeItem('havirkesht_username');
    localStorage.removeItem('havirkesht_login_time');
    localStorage.removeItem('havirkesht_token_expiry');
}

// تست دسترسی API
async function testApiAccess(token) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            const userData = await response.json();
            localStorage.setItem('havirkesht_user_data', JSON.stringify(userData));
            return userData;
        }
    } catch (error) {
        console.warn('خطا در دریافت اطلاعات کاربر:', error);
    }
    return null;
}

// تمدید توکن
async function refreshToken() {
    const refreshToken = localStorage.getItem('havirkesht_refresh_token');
    
    if (!refreshToken) {
        throw new Error('توکن رفرش موجود نیست');
    }
    
    const formData = new URLSearchParams();
    formData.append('grant_type', 'refresh_token');
    formData.append('refresh_token', refreshToken);
    formData.append('client_id', CLIENT_ID);
    formData.append('client_secret', CLIENT_SECRET);
    
    const response = await fetch(`${API_BASE_URL}/refresh_token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json'
        },
        body: formData
    });
    
    if (!response.ok) {
        throw new Error('خطا در تمدید توکن');
    }
    
    const data = await response.json();
    
    // ذخیره توکن جدید
    localStorage.setItem('havirkesht_token', data.access_token);
    
    if (data.refresh_token) {
        localStorage.setItem('havirkesht_refresh_token', data.refresh_token);
    }
    
    localStorage.setItem('havirkesht_token_expiry', calculateTokenExpiry(data));
    
    return data.access_token;
}

// بررسی اعتبار توکن
function isTokenValid() {
    const expiryTime = localStorage.getItem('havirkesht_token_expiry');
    if (!expiryTime) return false;
    
    const now = new Date().getTime();
    const expiry = parseInt(expiryTime);
    
    // 30 ثانیه قبل از انقضا هشدار می‌دهیم
    return now < (expiry - 30000);
}

// نمایش پیام
function showMessage(message, type = 'info') {
    const messageElement = document.getElementById('message');
    const icon = messageElement.querySelector('.message-icon');
    const text = messageElement.querySelector('.message-text');
    
    // تنظیم متن و آیکون
    text.textContent = message;
    
    switch(type) {
        case 'success':
            icon.className = 'fas fa-check-circle message-icon';
            messageElement.className = 'message success';
            break;
        case 'error':
            icon.className = 'fas fa-exclamation-circle message-icon';
            messageElement.className = 'message error';
            break;
        case 'warning':
            icon.className = 'fas fa-exclamation-triangle message-icon';
            messageElement.className = 'message warning';
            break;
        default:
            icon.className = 'fas fa-info-circle message-icon';
            messageElement.className = 'message info';
    }
    
    // پنهان کردن خودکار پیام‌های موفقیت و خطا
    if (type === 'success' || type === 'error') {
        setTimeout(() => {
            messageElement.style.opacity = '0';
            setTimeout(() => {
                messageElement.style.opacity = '1';
                messageElement.className = 'message info';
                icon.className = 'fas fa-info-circle message-icon';
                text.textContent = 'لطفاً اطلاعات حساب خود را وارد کنید';
            }, 300);
        }, 5000);
    }
}

// تنظیم حالت لودینگ برای دکمه
function setButtonLoading(button, isLoading, text = '') {
    if (isLoading) {
        button.disabled = true;
        button.innerHTML = `<i class="fas fa-spinner fa-spin loading-spinner"></i> ${text}`;
    } else {
        button.disabled = false;
        button.innerHTML = `<span class="btn-text">${text}</span><i class="fas fa-sign-in-alt btn-icon"></i>`;
    }
}

// تابع کمکی برای تست مستقیم API
async function testDirectApi() {
    try {
        // تست درخواست ساده به API
        const response = await fetch(`${API_BASE_URL}/`);
        if (response.ok) {
            console.log('API در دسترس است');
            return true;
        }
    } catch (error) {
        console.error('API در دسترس نیست:', error);
        return false;
    }
}

// بررسی وضعیت اولیه
if (localStorage.getItem('havirkesht_token')) {
    // اگر توکن موجود است، بررسی اعتبار آن
    if (isTokenValid()) {
        // اگر توکن معتبر است، مستقیماً به صفحه اصلی هدایت شو
        window.location.href = 'main.html';
    } else {
        // اگر توکن منقضی شده، سعی در تمدید آن
        refreshToken()
            .then(() => {
                window.location.href = 'main.html';
            })
            .catch(() => {
                // اگر تمدید نشد، اطلاعات را پاک کن
                clearUserData();
            });
    }
}