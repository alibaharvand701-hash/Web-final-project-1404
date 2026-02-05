const API_BASE_URL = 'https://edu-api.havirkesht.ir';

// مدیریت وضعیت
let currentSection = null;
let currentData = {};

// وقتی DOM لود شد
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    setupEventListeners();
    displayUsername();
    initializeTheme();
});

// بررسی احراز هویت
function checkAuth() {
    const token = localStorage.getItem('havirkesht_token');
    if (!token) {
        window.location.href = 'index.html';
    }
}

// نمایش نام کاربر
function displayUsername() {
    const username = localStorage.getItem('havirkesht_username') || 'کاربر';
    document.getElementById('usernameDisplay').textContent = `خوش آمدید، ${username}`;
}

// تنظیم تم تاریک
function initializeTheme() {
    const savedTheme = localStorage.getItem('havirkesht_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeButton(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('havirkesht_theme', newTheme);
    updateThemeButton(newTheme);
}

function updateThemeButton(theme) {
    const button = document.getElementById('themeToggle');
    if (theme === 'dark') {
        button.innerHTML = '<i class="fas fa-sun"></i> حالت روشن';
    } else {
        button.innerHTML = '<i class="fas fa-moon"></i> حالت تاریک';
    }
}

// تنظیم شنود رویدادها
function setupEventListeners() {
    // رویداد کلیک خارج از مودال
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('modal');
        if (e.target === modal) {
            closeModal();
        }
    });
}

// خروج از سیستم
async function logout() {
    try {
        const token = localStorage.getItem('havirkesht_token');
        if (token) {
            await apiRequest('/logout', 'POST');
        }
    } catch (error) {
        console.log('خروج از سرور انجام نشد');
    } finally {
        localStorage.removeItem('havirkesht_token');
        localStorage.removeItem('havirkesht_refresh_token');
        localStorage.removeItem('havirkesht_username');
        localStorage.removeItem('havirkesht_login_time');
        localStorage.removeItem('havirkesht_theme');
        window.location.href = 'index.html';
    }
}

// نمایش پیام
function showMessage(message, type = 'info') {
    const messageBox = document.getElementById('messageBox');
    messageBox.textContent = message;
    messageBox.className = `message-box ${type}`;
    messageBox.style.display = 'block';
    
    setTimeout(() => {
        messageBox.style.display = 'none';
    }, 5000);
}

// بارگذاری بخش‌ها
async function loadSection(sectionName) {
    try {
        currentSection = sectionName;
        const contentArea = document.getElementById('contentArea');
        
        // به‌روزرسانی منوی فعال
        document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));
        document.querySelector(`[onclick="loadSection('${sectionName}')"]`).classList.add('active');
        
        // نمایش لودینگ
        contentArea.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i>
                در حال بارگذاری...
            </div>
        `;
        
        // بارگذاری قالب بخش
        const template = await getSectionTemplate(sectionName);
        contentArea.innerHTML = template;
        
        // بارگذاری داده‌ها
        await loadSectionData(sectionName);
        
    } catch (error) {
        console.error('خطا در بارگذاری بخش:', error);
        showMessage('خطا در بارگذاری بخش', 'error');
    }
}

// دریافت قالب بخش
async function getSectionTemplate(sectionName) {
    const templates = {
        'cropYear': getCropYearTemplate(),
        'province': getProvinceTemplate(),
        'city': getCityTemplate(),
        'village': getVillageTemplate(),
        'cars': getCarsTemplate(),
        'driver': getDriverTemplate(),
        'factory': getFactoryTemplate(),
        'measureUnit': getMeasureUnitTemplate(),
        'pesticide': getPesticideTemplate(),
        'seed': getSeedTemplate(),
        'product': getProductTemplate(),
        'paymentReason': getPaymentReasonTemplate(),
        'productPrice': getProductPriceTemplate(),
        'purityPrice': getPurityPriceTemplate(),
        'farmer': getFarmerTemplate(),
        'factoryPayment': getFactoryPaymentTemplate(),
        'factorySeed': getFactorySeedTemplate(),
        'factoryPesticide': getFactoryPesticideTemplate(),
        'factorySugar': getFactorySugarTemplate(),
        'factoryWaste': getFactoryWasteTemplate()
    };
    
    return templates[sectionName] || `
        <div class="alert alert-info">
            <i class="fas fa-info-circle"></i>
            این بخش به زودی اضافه خواهد شد.
        </div>
    `;
}

// بارگذاری داده‌های بخش
async function loadSectionData(sectionName) {
    try {
        switch(sectionName) {
            case 'cropYear':
                await loadCropYears();
                break;
            case 'province':
                await loadProvinces();
                break;
            case 'city':
                await loadProvincesForSelect('cityProvinceSelect');
                await loadCities();
                break;
            case 'village':
                await loadCitiesForSelect('villageCitySelect');
                await loadVillages();
                break;
            case 'cars':
                await loadCars();
                break;
            case 'driver':
                await loadCarsForSelect('driverCarSelect');
                await loadDrivers();
                break;
            case 'factory':
                await loadFactories();
                break;
            case 'measureUnit':
                await loadMeasureUnits();
                break;
            case 'pesticide':
                await loadMeasureUnitsForSelect('pesticideUnitSelect');
                await loadPesticides();
                break;
            case 'seed':
                await loadMeasureUnitsForSelect('seedUnitSelect');
                await loadSeeds();
                break;
            case 'product':
                await loadMeasureUnitsForSelect('productUnitSelect');
                await loadCropYearsForSelect('productCropYearSelect');
                await loadProducts();
                break;
            case 'paymentReason':
                await loadPaymentReasons();
                break;
            case 'productPrice':
                await loadCropYearsForSelect('productPriceCropYearSelect');
                await loadProductPrices();
                break;
            case 'purityPrice':
                await loadCropYearsForSelect('purityPriceCropYearSelect');
                await loadPurityPrices();
                break;
            case 'farmer':
                await loadFarmers();
                break;
            case 'factoryPayment':
                await loadCropYearsForSelect('factoryPaymentCropYearSelect');
                await loadFactoriesForSelect('factoryPaymentFactorySelect');
                await loadFactoryPayments();
                break;
            case 'factorySeed':
                await loadFactoriesForSelect('factorySeedFactorySelect');
                await loadSeedsForSelect('factorySeedSeedSelect');
                await loadCropYearsForSelect('factorySeedCropYearSelect');
                await loadFactorySeeds();
                break;
            case 'factoryPesticide':
                await loadFactoriesForSelect('factoryPesticideFactorySelect');
                await loadPesticidesForSelect('factoryPesticidePesticideSelect');
                await loadCropYearsForSelect('factoryPesticideCropYearSelect');
                await loadFactoryPesticides();
                break;
            case 'factorySugar':
                await loadFactoriesForSelect('factorySugarFactorySelect');
                await loadCropYearsForSelect('factorySugarCropYearSelect');
                await loadFactorySugars();
                break;
            case 'factoryWaste':
                await loadFactoriesForSelect('factoryWasteFactorySelect');
                await loadCropYearsForSelect('factoryWasteCropYearSelect');
                await loadFactoryWastes();
                break;
        }
    } catch (error) {
        console.error(`خطا در بارگذاری داده‌های ${sectionName}:`, error);
        showMessage(`خطا در بارگذاری داده‌های ${sectionName}`, 'error');
    }
}

// API Functions
async function apiRequest(endpoint, method = 'GET', body = null, requiresAuth = true) {
    const headers = {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
    };
    
    if (requiresAuth) {
        const token = localStorage.getItem('havirkesht_token');
        if (!token) {
            logout();
            throw new Error('توکن احراز هویت یافت نشد');
        }
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const options = {
        method,
        headers
    };
    
    if (body) {
        options.body = JSON.stringify(body);
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        
        if (response.status === 401 && requiresAuth) {
            logout();
            throw new Error('احراز هویت نامعتبر است');
        }
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('خطای API:', errorText);
            
            try {
                const errorData = JSON.parse(errorText);
                if (errorData.detail && Array.isArray(errorData.detail)) {
                    const errorMessages = errorData.detail.map(err => err.msg).join(', ');
                    throw new Error(`خطا: ${errorMessages}`);
                }
                throw new Error(errorData.message || `خطای ${response.status}`);
            } catch {
                throw new Error(`خطای ${response.status}: ${errorText}`);
            }
        }
        
        // برای پاسخ‌های بدون محتوا
        if (response.status === 204) {
            return null;
        }
        
        return await response.json();
    } catch (error) {
        console.error('خطا در درخواست API:', error);
        throw error;
    }
}

// مودال
function openModal(content, title = '') {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="close-modal" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function closeModal() {
    const modal = document.getElementById('modal');
    if (modal) {
        modal.remove();
    }
}

// ================ قالب‌ها ================

// سال زراعی
function getCropYearTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-calendar"></i> مدیریت سال‌های زراعی</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن سال زراعی جدید</h4>
                <div class="form-group">
                    <label for="cropYearName">نام سال زراعی:</label>
                    <input type="text" id="cropYearName" class="form-control" placeholder="مثال: 1403-1404">
                </div>
                <button onclick="createCropYear()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن سال زراعی
                </button>
            </div>
            <div class="table-container">
                <h4>لیست سال‌های زراعی</h4>
                <div id="cropYearsList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// استان
function getProvinceTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-map"></i> مدیریت استان‌ها</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن استان جدید</h4>
                <div class="form-group">
                    <label for="provinceName">نام استان:</label>
                    <input type="text" id="provinceName" class="form-control" placeholder="مثال: تهران">
                </div>
                <button onclick="createProvince()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن استان
                </button>
            </div>
            <div class="table-container">
                <h4>لیست استان‌ها</h4>
                <div id="provincesList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// شهرستان
function getCityTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-city"></i> مدیریت شهرستان‌ها</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن شهرستان جدید</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="cityProvinceSelect">استان:</label>
                        <select id="cityProvinceSelect" class="form-control">
                            <option value="">انتخاب استان</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="cityName">نام شهرستان:</label>
                        <input type="text" id="cityName" class="form-control" placeholder="مثال: شیراز">
                    </div>
                </div>
                <button onclick="createCity()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن شهرستان
                </button>
            </div>
            <div class="table-container">
                <h4>لیست شهرستان‌ها</h4>
                <div id="citiesList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// روستا
function getVillageTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-home"></i> مدیریت روستاها</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن روستای جدید</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="villageCitySelect">شهرستان:</label>
                        <select id="villageCitySelect" class="form-control">
                            <option value="">انتخاب شهرستان</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="villageName">نام روستا:</label>
                        <input type="text" id="villageName" class="form-control" placeholder="مثال: دهقان‌آباد">
                    </div>
                </div>
                <button onclick="createVillage()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن روستا
                </button>
            </div>
            <div class="table-container">
                <h4>لیست روستاها</h4>
                <div id="villagesList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// خودرو
function getCarsTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-car"></i> مدیریت خودروها</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن خودرو جدید</h4>
                <div class="form-group">
                    <label for="carName">نام خودرو:</label>
                    <input type="text" id="carName" class="form-control" placeholder="مثال: کامیون 10 تن">
                </div>
                <button onclick="createCar()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن خودرو
                </button>
            </div>
            <div class="table-container">
                <h4>لیست خودروها</h4>
                <div id="carsList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// راننده
function getDriverTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-user-tie"></i> مدیریت رانندگان</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن راننده جدید</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="driverName">نام:</label>
                        <input type="text" id="driverName" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="driverLastName">نام خانوادگی:</label>
                        <input type="text" id="driverLastName" class="form-control">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="driverNationalCode">کد ملی:</label>
                        <input type="text" id="driverNationalCode" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="driverPhone">شماره تلفن:</label>
                        <input type="text" id="driverPhone" class="form-control">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="driverCarSelect">خودرو:</label>
                        <select id="driverCarSelect" class="form-control">
                            <option value="">انتخاب خودرو</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="driverLicensePlate">پلاک خودرو:</label>
                        <input type="text" id="driverLicensePlate" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="driverCapacity">ظرفیت (تن):</label>
                        <input type="number" id="driverCapacity" class="form-control" step="0.1">
                    </div>
                </div>
                <button onclick="createDriver()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> ثبت راننده
                </button>
            </div>
            <div class="table-container">
                <h4>لیست رانندگان</h4>
                <div id="driversList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// کارخانه
function getFactoryTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-industry"></i> مدیریت کارخانه‌ها</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن کارخانه جدید</h4>
                <div class="form-group">
                    <label for="factoryName">نام کارخانه:</label>
                    <input type="text" id="factoryName" class="form-control" placeholder="مثال: کارخانه قند اصفهان">
                </div>
                <button onclick="createFactory()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن کارخانه
                </button>
            </div>
            <div class="table-container">
                <h4>لیست کارخانه‌ها</h4>
                <div id="factoriesList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// واحد اندازه‌گیری
function getMeasureUnitTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-ruler"></i> مدیریت واحدهای اندازه‌گیری</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن واحد جدید</h4>
                <div class="form-group">
                    <label for="unitName">نام واحد:</label>
                    <input type="text" id="unitName" class="form-control" placeholder="مثال: کیلوگرم">
                </div>
                <button onclick="createMeasureUnit()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن واحد
                </button>
            </div>
            <div class="table-container">
                <h4>لیست واحدهای اندازه‌گیری</h4>
                <div id="measureUnitsList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// سم
function getPesticideTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-flask"></i> مدیریت انواع سم</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن سم جدید</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="pesticideName">نام سم:</label>
                        <input type="text" id="pesticideName" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="pesticideUnitSelect">واحد اندازه‌گیری:</label>
                        <select id="pesticideUnitSelect" class="form-control">
                            <option value="">انتخاب واحد</option>
                        </select>
                    </div>
                </div>
                <button onclick="createPesticide()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن سم
                </button>
            </div>
            <div class="table-container">
                <h4>لیست انواع سم</h4>
                <div id="pesticidesList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// بذر
function getSeedTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-seedling"></i> مدیریت انواع بذر</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن بذر جدید</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="seedName">نام بذر:</label>
                        <input type="text" id="seedName" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="seedUnitSelect">واحد اندازه‌گیری:</label>
                        <select id="seedUnitSelect" class="form-control">
                            <option value="">انتخاب واحد</option>
                        </select>
                    </div>
                </div>
                <button onclick="createSeed()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن بذر
                </button>
            </div>
            <div class="table-container">
                <h4>لیست انواع بذر</h4>
                <div id="seedsList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// محصول
function getProductTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-box"></i> مدیریت انواع کالا</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن کالای جدید</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="productName">نام کالا:</label>
                        <input type="text" id="productName" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="productUnitSelect">واحد اندازه‌گیری:</label>
                        <select id="productUnitSelect" class="form-control">
                            <option value="">انتخاب واحد</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="productCropYearSelect">سال زراعی:</label>
                        <select id="productCropYearSelect" class="form-control">
                            <option value="">انتخاب سال زراعی</option>
                        </select>
                    </div>
                </div>
                <button onclick="createProduct()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن کالا
                </button>
            </div>
            <div class="table-container">
                <h4>لیست انواع کالا</h4>
                <div id="productsList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// علت پرداخت
function getPaymentReasonTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-credit-card"></i> مدیریت انواع پرداخت</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن نوع پرداخت جدید</h4>
                <div class="form-group">
                    <label for="reasonName">نام نوع پرداخت:</label>
                    <input type="text" id="reasonName" class="form-control">
                </div>
                <button onclick="createPaymentReason()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> افزودن نوع پرداخت
                </button>
            </div>
            <div class="table-container">
                <h4>لیست انواع پرداخت</h4>
                <div id="paymentReasonsList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// قیمت محصول
function getProductPriceTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-tag"></i> مدیریت قیمت کالا</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن قیمت کالا</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="productPriceCropYearSelect">سال زراعی:</label>
                        <select id="productPriceCropYearSelect" class="form-control">
                            <option value="">انتخاب سال زراعی</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="sugarAmount">مقدار شکر در هر تن (کیلوگرم):</label>
                        <input type="number" id="sugarAmount" class="form-control" step="0.01">
                    </div>
                    <div class="form-group">
                        <label for="sugarPrice">قیمت هر کیلو شکر:</label>
                        <input type="number" id="sugarPrice" class="form-control" step="100">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="pulpAmount">مقدار تفاله در هر تن (کیلوگرم):</label>
                        <input type="number" id="pulpAmount" class="form-control" step="0.01">
                    </div>
                    <div class="form-group">
                        <label for="pulpPrice">قیمت هر کیلو تفاله:</label>
                        <input type="number" id="pulpPrice" class="form-control" step="100">
                    </div>
                </div>
                <button onclick="createProductPrice()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> ثبت قیمت کالا
                </button>
            </div>
            <div class="table-container">
                <h4>لیست قیمت‌های کالا</h4>
                <div id="productPricesList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// قیمت عیار
function getPurityPriceTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-gem"></i> مدیریت قیمت عیار</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن قیمت عیار</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="purityPriceCropYearSelect">سال زراعی:</label>
                        <select id="purityPriceCropYearSelect" class="form-control">
                            <option value="">انتخاب سال زراعی</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="basePurity">عیار پایه:</label>
                        <input type="number" id="basePurity" class="form-control" step="0.01" placeholder="مثال: 16.5">
                    </div>
                    <div class="form-group">
                        <label for="basePurityPrice">قیمت عیار پایه:</label>
                        <input type="number" id="basePurityPrice" class="form-control" step="1000">
                    </div>
                    <div class="form-group">
                        <label for="priceDifference">تفاوت قیمت (به ازای هر واحد):</label>
                        <input type="number" id="priceDifference" class="form-control" step="100">
                    </div>
                </div>
                <button onclick="createPurityPrice()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> ثبت قیمت عیار
                </button>
            </div>
            <div class="table-container">
                <h4>لیست قیمت‌های عیار</h4>
                <div id="purityPricesList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// کشاورز
function getFarmerTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-user-farmer"></i> مدیریت کشاورزان</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن کشاورز جدید</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="farmerNationalId">کد ملی:</label>
                        <input type="text" id="farmerNationalId" class="form-control" maxlength="10">
                    </div>
                    <div class="form-group">
                        <label for="farmerFullName">نام کامل:</label>
                        <input type="text" id="farmerFullName" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="farmerFatherName">نام پدر:</label>
                        <input type="text" id="farmerFatherName" class="form-control">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="farmerPhone">شماره تلفن:</label>
                        <input type="text" id="farmerPhone" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="farmerSheba1">شماره شبا ۱:</label>
                        <input type="text" id="farmerSheba1" class="form-control" placeholder="IR..." maxlength="26">
                    </div>
                    <div class="form-group">
                        <label for="farmerSheba2">شماره شبا ۲:</label>
                        <input type="text" id="farmerSheba2" class="form-control" placeholder="IR..." maxlength="26">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="farmerCardNumber">شماره کارت:</label>
                        <input type="text" id="farmerCardNumber" class="form-control" maxlength="16">
                    </div>
                    <div class="form-group">
                        <label for="farmerAddress">آدرس:</label>
                        <textarea id="farmerAddress" class="form-control" rows="2"></textarea>
                    </div>
                </div>
                <button onclick="createFarmer()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> ثبت کشاورز
                </button>
            </div>
            <div class="table-container">
                <h4>لیست کشاورزان</h4>
                <div id="farmersList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// واریزی کارخانه
function getFactoryPaymentTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-money-check"></i> مدیریت واریزی‌های کارخانه</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن واریزی جدید</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="factoryPaymentCropYearSelect">سال زراعی:</label>
                        <select id="factoryPaymentCropYearSelect" class="form-control">
                            <option value="">انتخاب سال زراعی</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="factoryPaymentFactorySelect">کارخانه:</label>
                        <select id="factoryPaymentFactorySelect" class="form-control">
                            <option value="">انتخاب کارخانه</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="paymentTitle">عنوان پرداخت:</label>
                        <input type="text" id="paymentTitle" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="paymentDate">تاریخ:</label>
                        <input type="date" id="paymentDate" class="form-control">
                    </div>
                    <div class="form-group">
                        <label for="paymentPrice">مبلغ:</label>
                        <input type="number" id="paymentPrice" class="form-control" step="1000">
                    </div>
                </div>
                <button onclick="createFactoryPayment()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> ثبت واریزی
                </button>
            </div>
            <div class="table-container">
                <h4>لیست واریزی‌های کارخانه</h4>
                <div id="factoryPaymentsList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// بذر کارخانه
function getFactorySeedTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-seedling"></i> مدیریت بذرهای کارخانه</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن بذر کارخانه</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="factorySeedFactorySelect">کارخانه:</label>
                        <select id="factorySeedFactorySelect" class="form-control">
                            <option value="">انتخاب کارخانه</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="factorySeedSeedSelect">نوع بذر:</label>
                        <select id="factorySeedSeedSelect" class="form-control">
                            <option value="">انتخاب بذر</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="factorySeedCropYearSelect">سال زراعی:</label>
                        <select id="factorySeedCropYearSelect" class="form-control">
                            <option value="">انتخاب سال زراعی</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="seedAmount">مقدار:</label>
                        <input type="number" id="seedAmount" class="form-control" step="0.01">
                    </div>
                    <div class="form-group">
                        <label for="farmerPrice">قیمت برای کشاورز:</label>
                        <input type="number" id="farmerPrice" class="form-control" step="100">
                    </div>
                    <div class="form-group">
                        <label for="factoryPrice">قیمت کارخانه:</label>
                        <input type="number" id="factoryPrice" class="form-control" step="100">
                    </div>
                </div>
                <button onclick="createFactorySeed()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> ثبت بذر کارخانه
                </button>
            </div>
            <div class="table-container">
                <h4>لیست بذرهای کارخانه</h4>
                <div id="factorySeedsList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// سم کارخانه
function getFactoryPesticideTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-flask"></i> مدیریت سموم کارخانه</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن سم کارخانه</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="factoryPesticideFactorySelect">کارخانه:</label>
                        <select id="factoryPesticideFactorySelect" class="form-control">
                            <option value="">انتخاب کارخانه</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="factoryPesticidePesticideSelect">نوع سم:</label>
                        <select id="factoryPesticidePesticideSelect" class="form-control">
                            <option value="">انتخاب سم</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="factoryPesticideCropYearSelect">سال زراعی:</label>
                        <select id="factoryPesticideCropYearSelect" class="form-control">
                            <option value="">انتخاب سال زراعی</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="pesticideAmount">مقدار:</label>
                        <input type="number" id="pesticideAmount" class="form-control" step="0.01">
                    </div>
                    <div class="form-group">
                        <label for="pesticideFarmerPrice">قیمت برای کشاورز:</label>
                        <input type="number" id="pesticideFarmerPrice" class="form-control" step="100">
                    </div>
                    <div class="form-group">
                        <label for="pesticideFactoryPrice">قیمت کارخانه:</label>
                        <input type="number" id="pesticideFactoryPrice" class="form-control" step="100">
                    </div>
                </div>
                <button onclick="createFactoryPesticide()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> ثبت سم کارخانه
                </button>
            </div>
            <div class="table-container">
                <h4>لیست سموم کارخانه</h4>
                <div id="factoryPesticidesList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// شکر کارخانه
function getFactorySugarTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-candy-cane"></i> مدیریت شکر کارخانه</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن شکر کارخانه</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="factorySugarFactorySelect">کارخانه:</label>
                        <select id="factorySugarFactorySelect" class="form-control">
                            <option value="">انتخاب کارخانه</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="factorySugarCropYearSelect">سال زراعی:</label>
                        <select id="factorySugarCropYearSelect" class="form-control">
                            <option value="">انتخاب سال زراعی</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="sugarWeightReceived">وزن دریافتی (کیلوگرم):</label>
                        <input type="number" id="sugarWeightReceived" class="form-control" step="0.01">
                    </div>
                    <div class="form-group">
                        <label for="sugarPriceReceived">قیمت دریافتی:</label>
                        <input type="number" id="sugarPriceReceived" class="form-control" step="1000">
                    </div>
                </div>
                <button onclick="createFactorySugar()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> ثبت شکر کارخانه
                </button>
            </div>
            <div class="table-container">
                <h4>لیست شکرهای کارخانه</h4>
                <div id="factorySugarsList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// تفاله کارخانه
function getFactoryWasteTemplate() {
    return `
        <div class="form-container">
            <h3><i class="fas fa-apple-alt"></i> مدیریت تفاله کارخانه</h3>
            <div class="form-card">
                <h4><i class="fas fa-plus"></i> افزودن تفاله کارخانه</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label for="factoryWasteFactorySelect">کارخانه:</label>
                        <select id="factoryWasteFactorySelect" class="form-control">
                            <option value="">انتخاب کارخانه</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="factoryWasteCropYearSelect">سال زراعی:</label>
                        <select id="factoryWasteCropYearSelect" class="form-control">
                            <option value="">انتخاب سال زراعی</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="wasteWeightReceived">وزن دریافتی (کیلوگرم):</label>
                        <input type="number" id="wasteWeightReceived" class="form-control" step="0.01">
                    </div>
                    <div class="form-group">
                        <label for="wastePriceReceived">قیمت دریافتی:</label>
                        <input type="number" id="wastePriceReceived" class="form-control" step="1000">
                    </div>
                </div>
                <button onclick="createFactoryWaste()" class="btn btn-primary">
                    <i class="fas fa-plus"></i> ثبت تفاله کارخانه
                </button>
            </div>
            <div class="table-container">
                <h4>لیست تفاله‌های کارخانه</h4>
                <div id="factoryWastesList">
                    <div class="loading-small">
                        <i class="fas fa-spinner fa-spin"></i> در حال بارگذاری...
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ================ توابع بارگذاری عمومی ================

async function loadDataForSelect(endpoint, selectId, valueField = 'id', textField = 'name') {
    try {
        const data = await apiRequest(endpoint);
        const select = document.getElementById(selectId);
        
        // حفظ مقدار قبلی
        const previousValue = select ? select.value : '';
        
        // پاک کردن گزینه‌های قبلی (به جز اولین گزینه)
        if (select && select.options.length > 0) {
            select.innerHTML = '<option value="">انتخاب کنید</option>';
        }
        
        if (data && data.items && data.items.length > 0) {
            data.items.forEach(item => {
                const option = document.createElement('option');
                option.value = item[valueField];
                option.textContent = item[textField] || item[valueField];
                if (select) select.appendChild(option);
            });
        }
        
        // بازگرداندن مقدار قبلی
        if (select && previousValue) {
            select.value = previousValue;
        }
    } catch (error) {
        console.error(`خطا در بارگذاری داده‌ها برای ${selectId}:`, error);
    }
}

// بارگذاری سال‌های زراعی
async function loadCropYearsForSelect(selectId) {
    await loadDataForSelect('/crop_year/', selectId, 'id', 'crop_year_name');
}

// بارگذاری استان‌ها
async function loadProvincesForSelect(selectId) {
    await loadDataForSelect('/province/', selectId, 'id', 'province');
}

// بارگذاری شهرستان‌ها
async function loadCitiesForSelect(selectId) {
    await loadDataForSelect('/city/', selectId, 'id', 'city');
}

// بارگذاری خودروها
async function loadCarsForSelect(selectId) {
    await loadDataForSelect('/cars/', selectId, 'id', 'name');
}

// بارگذاری کارخانه‌ها
async function loadFactoriesForSelect(selectId) {
    await loadDataForSelect('/factory/', selectId, 'id', 'factory_name');
}

// بارگذاری واحدهای اندازه‌گیری
async function loadMeasureUnitsForSelect(selectId) {
    await loadDataForSelect('/measure_unit/', selectId, 'id', 'unit_name');
}

// بارگذاری سموم برای انتخاب
async function loadPesticidesForSelect(selectId) {
    await loadDataForSelect('/pesticide/', selectId, 'id', 'pesticide_name');
}

// بارگذاری بذرها برای انتخاب
async function loadSeedsForSelect(selectId) {
    await loadDataForSelect('/seed/', selectId, 'id', 'seed_name');
}

// ================ توابع CRUD ================

// سال زراعی
async function loadCropYears() {
    await loadGenericList('/crop_year/', 'cropYearsList', ['crop_year_name', 'created_at'], 'cropYear');
}

async function createCropYear() {
    const name = document.getElementById('cropYearName')?.value.trim();
    if (!name) {
        showMessage('لطفاً نام سال زراعی را وارد کنید', 'error');
        return;
    }
    
    try {
        await apiRequest('/crop_year/', 'POST', { crop_year_name: name });
        showMessage('سال زراعی با موفقیت اضافه شد', 'success');
        document.getElementById('cropYearName').value = '';
        await loadCropYears();
    } catch (error) {
        showMessage('خطا در ایجاد سال زراعی', 'error');
    }
}

// استان
async function loadProvinces() {
    await loadGenericList('/province/', 'provincesList', ['province', 'created_at'], 'province');
}

async function createProvince() {
    const name = document.getElementById('provinceName')?.value.trim();
    if (!name) {
        showMessage('لطفاً نام استان را وارد کنید', 'error');
        return;
    }
    
    try {
        await apiRequest('/province/', 'POST', { province: name });
        showMessage('استان با موفقیت اضافه شد', 'success');
        document.getElementById('provinceName').value = '';
        await loadProvinces();
    } catch (error) {
        showMessage('خطا در ایجاد استان', 'error');
    }
}

async function deleteProvince(provinceName) {
    if (!confirm(`آیا از حذف استان "${provinceName}" اطمینان دارید؟`)) return;
    
    try {
        await apiRequest(`/province/${encodeURIComponent(provinceName)}`, 'DELETE');
        showMessage('استان با موفقیت حذف شد', 'success');
        await loadProvinces();
    } catch (error) {
        showMessage('خطا در حذف استان', 'error');
    }
}

// شهرستان
async function loadCities() {
    await loadGenericList('/city/', 'citiesList', ['city', 'province_name', 'created_at'], 'city');
}

async function createCity() {
    const provinceId = document.getElementById('cityProvinceSelect')?.value;
    const name = document.getElementById('cityName')?.value.trim();
    
    if (!provinceId) {
        showMessage('لطفاً استان را انتخاب کنید', 'error');
        return;
    }
    if (!name) {
        showMessage('لطفاً نام شهرستان را وارد کنید', 'error');
        return;
    }
    
    try {
        await apiRequest('/city/', 'POST', {
            city: name,
            province_id: parseInt(provinceId)
        });
        showMessage('شهرستان با موفقیت اضافه شد', 'success');
        document.getElementById('cityName').value = '';
        await loadCities();
    } catch (error) {
        showMessage('خطا در ایجاد شهرستان', 'error');
    }
}

// ================ توابع کمکی ================

// تابع عمومی برای بارگذاری لیست
async function loadGenericList(endpoint, containerId, fields, entityName) {
    try {
        const data = await apiRequest(endpoint);
        const container = document.getElementById(containerId);
        
        if (!container) return;
        
        if (data && data.items && data.items.length > 0) {
            let html = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ردیف</th>
            `;
            
            fields.forEach(field => {
                const fieldNames = {
                    'crop_year_name': 'سال زراعی',
                    'province': 'استان',
                    'province_name': 'استان',
                    'city': 'شهرستان',
                    'village': 'روستا',
                    'city_name': 'شهر',
                    'created_at': 'تاریخ ایجاد',
                    'factory_name': 'کارخانه',
                    'unit_name': 'واحد',
                    'pesticide_name': 'سم',
                    'seed_name': 'بذر',
                    'product_name': 'کالا',
                    'reason_name': 'علت پرداخت',
                    'crop_year_name': 'سال زراعی',
                    'full_name': 'نام',
                    'father_name': 'نام پدر',
                    'phone_number': 'تلفن'
                };
                html += `<th>${fieldNames[field] || field}</th>`;
            });
            
            html += `
                            <th>عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            data.items.forEach((item, index) => {
                html += `<tr><td>${index + 1}</td>`;
                
                fields.forEach(field => {
                    let value = item[field];
                    if (field === 'created_at' && value) {
                        value = new Date(value).toLocaleDateString('fa-IR');
                    }
                    html += `<td>${value || '-'}</td>`;
                });
                
                html += `
                    <td class="table-actions">
                        <button onclick="viewDetail('${entityName}', ${item.id})" class="btn btn-info btn-sm">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button onclick="deleteItem('${entityName}', '${item[fields[0]]}', ${item.id})" class="btn btn-danger btn-sm">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>`;
            });
            
            html += `</tbody></table>`;
            container.innerHTML = html;
        } else {
            container.innerHTML = '<p class="text-muted">داده‌ای یافت نشد.</p>';
        }
    } catch (error) {
        console.error(`خطا در بارگذاری ${entityName}:`, error);
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<p class="text-danger">خطا در بارگذاری داده‌ها</p>`;
        }
    }
}

// توابع حذف و مشاهده
async function deleteItem(entity, name, id) {
    if (!confirm(`آیا از حذف "${name}" اطمینان دارید؟`)) return;
    
    try {
        let endpoint;
        switch(entity) {
            case 'province':
                endpoint = `/province/${encodeURIComponent(name)}`;
                break;
            case 'city':
                endpoint = `/city/${encodeURIComponent(name)}`;
                break;
            default:
                endpoint = `/${entity}/${id}`;
        }
        
        await apiRequest(endpoint, 'DELETE');
        showMessage('با موفقیت حذف شد', 'success');
        await loadSection(currentSection);
    } catch (error) {
        showMessage('خطا در حذف', 'error');
    }
}

function viewDetail(entity, id) {
    openModal(`<p>جزئیات ${entity} با شناسه ${id} به زودی نمایش داده خواهد شد.</p>`, `جزئیات ${entity}`);
}
