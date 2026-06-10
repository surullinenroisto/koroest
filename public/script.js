let currentUser = null;
let authToken = null;
let currentFilter = 'all';
const API_URL = 'http://localhost:3000/api';

function isMobile() { return window.innerWidth <= 900; }

function saveUser() {
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        if (authToken) localStorage.setItem('authToken', authToken);
    } else {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
    }
}

function loadUser() {
    const saved = localStorage.getItem('currentUser');
    const savedToken = localStorage.getItem('authToken');
    if (saved && savedToken) {
        currentUser = JSON.parse(saved);
        authToken = savedToken;
    }
}

function toggleMenu() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.toggle('mobile-hidden');
}

function goHome() {
    if (currentUser) {
        if (currentUser.is_admin) renderAdmin();
        else renderUserDashboard();
    } else renderHome();
}

function logout() {
    currentUser = null;
    authToken = null;
    saveUser();
    renderHome();
}

async function apiRequest(endpoint, method, data) {
    const headers = {
        'Content-Type': 'application/json'
    };
    
    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers,
        body: data ? JSON.stringify(data) : undefined
    });
    
    if (response.status === 401) {
        const error = await response.json();
        if (error.message === 'Токен истек. Войдите снова.') {
            alert('Сессия истекла. Пожалуйста, войдите снова.');
            logout();
            renderLogin();
        }
    }
    
    return response;
}

function phoneMask(e) {
    let input = e.target;
    let value = input.value.replace(/\D/g, '');
    
    if (value.length > 11) value = value.slice(0, 11);
    
    let formatted = '';
    if (value.length > 0) {
        formatted = '8';
        if (value.length > 1) {
            formatted += '(' + value.slice(1, 4);
        }
        if (value.length > 4) {
            formatted += ')' + value.slice(4, 7);
        }
        if (value.length > 7) {
            formatted += '-' + value.slice(7, 9);
        }
        if (value.length > 9) {
            formatted += '-' + value.slice(9, 11);
        }
    }
    
    input.value = formatted;
}

function loginMask(e) {
    let input = e.target;
    input.value = input.value.replace(/[^a-zA-Z0-9]/g, '');
}

function nameMask(e) {
    let input = e.target;
    input.value = input.value.replace(/[^А-Яа-яЁё\s]/g, '');
}

function renderHome() {
    document.getElementById('app').innerHTML = `
        <header class="header-public">
            <div class="logo" onclick="goHome()">Корочки.есть</div>
            <div class="header-actions">
                <button class="btn btn-primary" onclick="renderLogin()">Войти</button>
                <button class="btn btn-secondary" onclick="renderRegister()">Регистрация</button>
            </div>
        </header>
        <div class="home-hero">
            <div class="hero-card">
                <h1>Получите удостоверение<br>о повышении квалификации</h1>
                <p>Официальные документы · Удобная запись · Быстрое подтверждение</p>
                <button class="btn btn-primary btn-large" onclick="renderRegister()">Записаться на курс</button>
            </div>
            
            <div class="slider-container">
                <div class="slider">
                    <div class="slide"><img src="media/image07.jpg" alt="Курсы 1С"></div>
                    <div class="slide"><img src="media/image06.jpg" alt="Web-разработка"></div>
                    <div class="slide"><img src="media/image08.webp" alt="Цифровой маркетинг"></div>
                    <div class="slide"><img src="media/image10.webp" alt="Базы данных"></div>
                </div>
                <button class="slider-btn prev">❮</button>
                <button class="slider-btn next">❯</button>
            </div>
            
            <div class="home-features">
                <div class="feature-card">
                    <h3>Официальные документы</h3>
                    <p>Государственного образца с внесением в реестр</p>
                </div>
                <div class="feature-card">
                    <h3>Быстрое оформление</h3>
                    <p>Подайте заявку онлайн — менеджер свяжется в течение дня</p>
                </div>
                <div class="feature-card">
                    <h3>Широкий выбор курсов</h3>
                    <p>1С, веб-разработка, цифровой маркетинг и другие</p>
                </div>
            </div>
        </div>
    `;
    
    initSlider();
}

function initSlider() {
    let slideIndex = 0;
    const slides = document.querySelectorAll('.slide');
    if (!slides.length) return;
    function showSlides() {
        slides.forEach((slide, i) => {
            slide.style.display = i === slideIndex ? 'block' : 'none';
        });
    }
    function nextSlide() { slideIndex = (slideIndex + 1) % slides.length; showSlides(); }
    function prevSlide() { slideIndex = (slideIndex - 1 + slides.length) % slides.length; showSlides(); }
    
    const nextBtn = document.querySelector('.slider-btn.next');
    const prevBtn = document.querySelector('.slider-btn.prev');
    
    if (nextBtn) {
        const newNext = nextBtn.cloneNode(true);
        nextBtn.parentNode.replaceChild(newNext, nextBtn);
        newNext.addEventListener('click', nextSlide);
    }
    
    if (prevBtn) {
        const newPrev = prevBtn.cloneNode(true);
        prevBtn.parentNode.replaceChild(newPrev, prevBtn);
        newPrev.addEventListener('click', prevSlide);
    }
    
    showSlides();
    if (window.sliderInterval) clearInterval(window.sliderInterval);
    window.sliderInterval = setInterval(nextSlide, 3000);
}

function renderLogin() {
    document.getElementById('app').innerHTML = `
        <header class="header-public">
            <div class="logo" onclick="goHome()">Корочки.есть</div>
        </header>
        <div class="auth-wrap">
            <div class="card">
                <h2 style="text-align:center;margin-bottom:1.5rem;">Вход в аккаунт</h2>
                <input type="text" id="loginInput" placeholder="Логин (латиница, цифры, не менее 6)" />
                <input type="password" id="passwordInput" placeholder="Пароль (мин. 8 символов)" />
                <div id="loginMsg" style="min-height:28px;margin:4px 0 12px;text-align:center;"></div>
                <button class="btn btn-primary" style="width:100%;" onclick="loginUser()">Войти</button>
                <p style="text-align:center;margin-top:1rem;">
                    Нет аккаунта? <span style="color:#4b5563;cursor:pointer;font-weight:600;" onclick="renderRegister()">Регистрация</span>
                </p>
            </div>
        </div>
    `;
    
    const loginInput = document.getElementById('loginInput');
    if (loginInput) {
        loginInput.addEventListener('input', loginMask);
    }
}

async function loginUser() {
    const login = document.getElementById('loginInput').value.trim();
    const password = document.getElementById('passwordInput').value.trim();
    const msg = document.getElementById('loginMsg');

    if (!login || !password) {
        msg.innerHTML = '<span style="color:#ef4444">Заполните все поля</span>';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ login, password })
        });
        
        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            saveUser();
            if (currentUser.is_admin) renderAdmin();
            else renderUserDashboard();
        } else {
            msg.innerHTML = `<span style="color:#ef4444">${data.message}</span>`;
        }
    } catch (error) {
        msg.innerHTML = '<span style="color:#ef4444">Ошибка подключения к серверу</span>';
    }
}

function renderRegister() {
    document.getElementById('app').innerHTML = `
        <header class="header-public">
            <div class="logo" onclick="goHome()">Корочки.есть</div>
        </header>
        <div class="auth-wrap">
            <div class="card">
                <h2 style="text-align:center;margin-bottom:1.5rem;">Регистрация</h2>
                <div class="form-row">
                    <input type="text" id="regFirstName" placeholder="Имя (только кириллица)" />
                    <input type="text" id="regLastName" placeholder="Фамилия (только кириллица)" />
                </div>
                <input type="text" id="regLogin" placeholder="Логин (латиница, цифры, не менее 6)" />
                <input type="password" id="regPassword" placeholder="Пароль (мин. 8 символов)" />
                <input type="tel" id="regPhone" placeholder="Телефон: 8(XXX)XXX-XX-XX" maxlength="16" />
                <input type="email" id="regEmail" placeholder="Email" />
                <div id="regMsg" style="min-height:28px;margin:4px 0 12px;text-align:center;"></div>
                <button class="btn btn-primary" style="width:100%;" onclick="registerUser()">Зарегистрироваться</button>
                <p style="text-align:center;margin-top:1rem;">
                    Уже есть аккаунт? <span style="color:#4b5563;cursor:pointer;font-weight:600;" onclick="renderLogin()">Войти</span>
                </p>
            </div>
        </div>
    `;
    
    const phoneInput = document.getElementById('regPhone');
    if (phoneInput) {
        phoneInput.addEventListener('input', phoneMask);
    }
    
    const loginInput = document.getElementById('regLogin');
    if (loginInput) {
        loginInput.addEventListener('input', loginMask);
    }
    
    const firstNameInput = document.getElementById('regFirstName');
    const lastNameInput = document.getElementById('regLastName');
    if (firstNameInput) {
        firstNameInput.addEventListener('input', nameMask);
    }
    if (lastNameInput) {
        lastNameInput.addEventListener('input', nameMask);
    }
}

async function registerUser() {
    const first_name = document.getElementById('regFirstName').value.trim();
    const last_name = document.getElementById('regLastName').value.trim();
    const full_name = `${first_name} ${last_name}`.trim();
    const login = document.getElementById('regLogin').value.trim();
    const password = document.getElementById('regPassword').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const msg = document.getElementById('regMsg');

    const loginRegex = /^[a-zA-Z0-9]{6,}$/;
    const phoneRegex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/;
    const emailRegex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
    const cyrillicSpace = /^[А-Яа-яЁё\s]+$/;

    if (!first_name || !last_name || !login || !password || !phone || !email) {
        msg.innerHTML = `<span style="color:#ef4444">Заполните все поля</span>`; return;
    }
    if (!loginRegex.test(login)) {
        msg.innerHTML = `<span style="color:#ef4444">Логин: только латиница и цифры, ≥6 символов</span>`; return;
    }
    if (password.length < 8) {
        msg.innerHTML = `<span style="color:#ef4444">Пароль должен быть не менее 8 символов</span>`; return;
    }
    if (!cyrillicSpace.test(full_name)) {
        msg.innerHTML = `<span style="color:#ef4444">ФИО: только кириллица и пробелы</span>`; return;
    }
    if (!phoneRegex.test(phone)) {
        msg.innerHTML = `<span style="color:#ef4444">Телефон: формат 8(XXX)XXX-XX-XX</span>`; return;
    }
    if (!emailRegex.test(email)) {
        msg.innerHTML = `<span style="color:#ef4444">Неверный формат email</span>`; return;
    }

    try {
        const response = await fetch(`${API_URL}/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ login, password, full_name, phone, email })
        });
        
        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            saveUser();
            msg.innerHTML = `<span style="color:#10b981">Успешно! Переход...</span>`;
            setTimeout(() => {
                if (currentUser.is_admin) renderAdmin();
                else renderUserDashboard();
            }, 1400);
        } else {
            msg.innerHTML = `<span style="color:#ef4444">${data.message}</span>`;
        }
    } catch (error) {
        console.error('Ошибка:', error);
        msg.innerHTML = '<span style="color:#ef4444">Ошибка подключения к серверу</span>';
    }
}

function buildLayout(sidebarHtml, content) {
    const hiddenClass = isMobile() ? 'mobile-hidden' : '';
    document.getElementById('app').innerHTML = `
        <header>
            <button class="burger-btn" onclick="toggleMenu()">☰</button>
            <div class="logo" onclick="goHome()">Корочки.есть</div>
            <div class="header-username">${currentUser.full_name}</div>
        </header>
        <div class="layout">
            <nav id="sidebar" class="${hiddenClass}">${sidebarHtml}</nav>
            <div class="layout-content">${content}</div>
        </div>
    `;
}

function userSidebarLinks(active) {
    return `
        <div class="sidebar-link ${active === 'dashboard' ? 'active' : ''}" onclick="goHome()">Главная</div>
        <div class="sidebar-link ${active === 'apply' ? 'active' : ''}" onclick="renderApply()">Подать заявку</div>
        <div class="sidebar-link ${active === 'myapps' ? 'active' : ''}" onclick="renderMyApplications()">Мои заявки</div>
        <div class="sidebar-link danger" onclick="logout()">Выйти</div>
    `;
}

function adminSidebarLinks() {
    return `
        <div class="sidebar-link active" onclick="renderAdmin()">Все заявки</div>
        <div class="sidebar-link danger" onclick="logout()">Выйти</div>
    `;
}

async function renderUserDashboard() {
    let reviews = [];
    try {
        const response = await apiRequest('/applications/reviews', 'GET');
        if (response.ok) {
            reviews = await response.json();
        }
    } catch (error) {
        console.error('Ошибка загрузки отзывов:', error);
    }
    
    const coursesHtml = `
        <div class="dashboard-container">
            <div class="dashboard-courses">
                <h2 class="section-title">Популярные курсы</h2>
                <div class="courses-grid">
                    <div class="course-card">
                        <img src="media/image01.webp" alt="1С Предприятие" class="course-img" onerror="this.src='https://placehold.co/300x180/4b5563/white?text=1%D0%A1'">
                        <div class="course-info">
                            <h3>1С: Предприятие</h3>
                            <p>Автоматизация учета и управления предприятием</p>
                            <span class="course-price">12 000 ₽</span>
                            <button class="btn btn-primary btn-sm" onclick="renderApply()">Записаться</button>
                        </div>
                    </div>
                    <div class="course-card">
                        <img src="media/image02.jpg" alt="Web-разработка" class="course-img" onerror="this.src='https://placehold.co/300x180/374151/white?text=Web'">
                        <div class="course-info">
                            <h3>Web-разработка</h3>
                            <p>HTML, CSS, JavaScript, React, Node.js</p>
                            <span class="course-price">15 000 ₽</span>
                            <button class="btn btn-primary btn-sm" onclick="renderApply()">Записаться</button>
                        </div>
                    </div>
                    <div class="course-card">
                        <img src="media/image04.jpg" alt="Базы данных" class="course-img" onerror="this.src='https://placehold.co/300x180/6b7280/white?text=SQL'">
                        <div class="course-info">
                            <h3>Базы данных</h3>
                            <p>Проектирование, SQL, PostgreSQL</p>
                            <span class="course-price">10 000 ₽</span>
                            <button class="btn btn-primary btn-sm" onclick="renderApply()">Записаться</button>
                        </div>
                    </div>
                    <div class="course-card">
                        <img src="media/image05.jpg" alt="Цифровой маркетинг" class="course-img" onerror="this.src='https://placehold.co/300x180/4b5563/white?text=Маркетинг'">
                        <div class="course-info">
                            <h3>Цифровой маркетинг</h3>
                            <p>SEO, контекстная реклама, SMM</p>
                            <span class="course-price">8 000 ₽</span>
                            <button class="btn btn-primary btn-sm" onclick="renderApply()">Записаться</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-reviews">
                <h2 class="section-title">Отзывы наших студентов</h2>
                <div class="reviews-carousel">
                    <button class="carousel-btn rev-prev">❮</button>
                    <div class="reviews-container">
                        ${reviews.length > 0 ? reviews.map(review => `
                            <div class="review-slide">
                                <div class="review-content">
                                    <p class="review-text">"${review.review}"</p>
                                    <p class="review-author">— ${review.full_name}</p>
                                    <p class="review-course">Курс: ${review.course_name}</p>
                                </div>
                            </div>
                        `).join('') : `
                            <div class="review-slide">
                                <div class="review-content">
                                    <p class="review-text">"Отличные курсы! Всё понятно и доступно. Спасибо!"</p>
                                    <p class="review-author">— Анна Иванова</p>
                                    <p class="review-course">Курс: Web-разработка</p>
                                </div>
                            </div>
                            <div class="review-slide">
                                <div class="review-content">
                                    <p class="review-text">"Получил удостоверение, теперь работаю программистом"</p>
                                    <p class="review-author">— Дмитрий Петров</p>
                                    <p class="review-course">Курс: 1С: Предприятие</p>
                                </div>
                            </div>
                            <div class="review-slide">
                                <div class="review-content">
                                    <p class="review-text">"Отличная подача материала, всё структурировано"</p>
                                    <p class="review-author">— Елена Смирнова</p>
                                    <p class="review-course">Курс: Базы данных</p>
                                </div>
                            </div>
                        `}
                    </div>
                    <button class="carousel-btn rev-next">❯</button>
                </div>
            </div>
        </div>
    `;
    
    buildLayout(userSidebarLinks('dashboard'), coursesHtml);
    initReviewsCarousel();
}

function initReviewsCarousel() {
    let reviewIndex = 0;
    const slides = document.querySelectorAll('.review-slide');
    if (!slides.length) return;
    
    function showSlides() {
        slides.forEach((slide, i) => {
            slide.style.display = i === reviewIndex ? 'flex' : 'none';
        });
    }
    
    function nextSlide() { 
        reviewIndex = (reviewIndex + 1) % slides.length; 
        showSlides(); 
    }
    
    function prevSlide() { 
        reviewIndex = (reviewIndex - 1 + slides.length) % slides.length; 
        showSlides(); 
    }
    
    const nextBtn = document.querySelector('.rev-next');
    const prevBtn = document.querySelector('.rev-prev');
    
    if (nextBtn) {
        const newNext = nextBtn.cloneNode(true);
        nextBtn.parentNode.replaceChild(newNext, nextBtn);
        newNext.addEventListener('click', nextSlide);
    }
    
    if (prevBtn) {
        const newPrev = prevBtn.cloneNode(true);
        prevBtn.parentNode.replaceChild(newPrev, prevBtn);
        newPrev.addEventListener('click', prevSlide);
    }
    
    showSlides();
    if (window.reviewInterval) clearInterval(window.reviewInterval);
    window.reviewInterval = setInterval(nextSlide, 5000);
}

function renderApply() {
    buildLayout(userSidebarLinks('apply'), `
        <div class="card">
            <h2>Подать заявку на курс</h2>
            <select id="course_name">
                <option value="">Выберите курс</option>
                <option value="Основы алгоритмизации и программирования">Основы алгоритмизации и программирования</option>
                <option value="Основы веб-дизайна">Основы веб-дизайна</option>
                <option value="Основы проектирования баз данных">Основы проектирования баз данных</option>
            </select>
            <input type="date" id="start_date" class="form-control" />
            <small style="color: #6b7280; display: block; margin-top: -8px; margin-bottom: 8px;">Дата от сегодня до +6 месяцев</small>
            <select id="payment_method">
                <option value="">Способ оплаты</option>
                <option value="Наличными">Наличными</option>
                <option value="Переводом по номеру телефона">Переводом по номеру телефона</option>
            </select>
            <textarea id="comment" placeholder="Комментарий к заявке (необязательно)" style="height:90px;"></textarea>
            <div id="applyMsg"></div>
            <button class="btn btn-primary" onclick="submitApplication()">Отправить заявку</button>
        </div>
    `);
    
    const dateInput = document.getElementById('start_date');
    if (dateInput) {
        const today = new Date();
        const maxDate = new Date();
        maxDate.setMonth(today.getMonth() + 6);
        
        const formatDate = (date) => date.toISOString().split('T')[0];
        
        dateInput.min = formatDate(today);
        dateInput.max = formatDate(maxDate);
        
        dateInput.addEventListener('blur', function() {
            const value = this.value;
            if (value) {
                const selectedDate = new Date(value);
                const todayDate = new Date();
                todayDate.setHours(0, 0, 0, 0);
                const maxDateObj = new Date();
                maxDateObj.setMonth(todayDate.getMonth() + 6);
                maxDateObj.setHours(0, 0, 0, 0);
                
                if (selectedDate < todayDate) {
                    alert('Дата не может быть раньше сегодняшнего дня');
                    this.value = formatDate(todayDate);
                } else if (selectedDate > maxDateObj) {
                    alert('Дата не может быть позже чем через 6 месяцев');
                    this.value = formatDate(maxDateObj);
                }
            }
        });
    }
}

async function submitApplication() {
    const course_name = document.getElementById('course_name').value;
    const start_date = document.getElementById('start_date').value;
    const payment_method = document.getElementById('payment_method').value;
    const comment = document.getElementById('comment').value.trim();
    const msg = document.getElementById('applyMsg');

    if (!course_name || !start_date || !payment_method) {
        msg.innerHTML = `<span style="color:#ef4444">Заполните обязательные поля</span>`;
        return;
    }

    const selectedDate = new Date(start_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const maxDate = new Date();
    maxDate.setMonth(today.getMonth() + 6);
    maxDate.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        msg.innerHTML = `<span style="color:#ef4444">Дата не может быть раньше сегодняшнего дня</span>`;
        return;
    }
    
    if (selectedDate > maxDate) {
        msg.innerHTML = `<span style="color:#ef4444">Дата не может быть позже чем через 6 месяцев</span>`;
        return;
    }

    const response = await apiRequest('/applications', 'POST', {
        course_name,
        start_date,
        payment_method,
        comment
    });

    if (response.ok) {
        msg.innerHTML = `<span style="color:#10b981">Заявка отправлена!</span>`;
        setTimeout(() => renderMyApplications(), 1500);
    } else {
        const error = await response.json();
        msg.innerHTML = `<span style="color:#ef4444">${error.message || 'Ошибка при отправке'}</span>`;
    }
}

async function renderMyApplications() {
    const response = await apiRequest(`/applications/user/${currentUser.id}`, 'GET');
    const apps = await response.json();

    let html = `<div class="card"><h2>Мои заявки (${apps.length})</h2>`;
    if (apps.length === 0) {
        html += `<p>Заявок пока нет</p>`;
    } else {
        apps.forEach(a => {
            const canReview = a.status === 'Обучение завершено';
            html += `
                <div class="app-card">
                    <div class="app-card-header">
                        <strong>${a.course_name}</strong>
                        <span class="status-badge status-${statusClass(a.status)}">${a.status}</span>
                    </div>
                    <div class="app-card-meta">Дата начала: ${a.start_date}</div>
                    ${a.comment ? `<div class="comment-box">Комментарий: ${a.comment}</div>` : ''}
                    ${canReview && !a.review ? `
                        <textarea id="review_${a.id}" placeholder="Напишите отзыв о курсе..." style="width:100%;margin-top:12px;"></textarea>
                        <button class="btn btn-primary" onclick="submitReview(${a.id})">Отправить отзыв</button>
                    ` : a.review ? `<div class="review-box">Отзыв: ${a.review}</div>` : ''}
                </div>
            `;
        });
    }
    html += `</div>`;
    buildLayout(userSidebarLinks('myapps'), html);
}

async function submitReview(id) {
    const review = document.getElementById(`review_${id}`).value.trim();
    if (!review) return;
    await apiRequest(`/applications/${id}/review`, 'POST', { review });
    renderMyApplications();
}

async function renderAdmin(filter = 'all') {
    currentFilter = filter;
    const response = await apiRequest('/applications/admin/all', 'GET');
    let apps = await response.json();
    apps.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const filtered = filter === 'all' ? apps :
        filter === 'new' ? apps.filter(a => a.status === 'Новая') :
        filter === 'studying' ? apps.filter(a => a.status === 'Идет обучение') :
        apps.filter(a => a.status === 'Обучение завершено');

    const counts = {
        all: apps.length,
        new: apps.filter(a => a.status === 'Новая').length,
        studying: apps.filter(a => a.status === 'Идет обучение').length,
        completed: apps.filter(a => a.status === 'Обучение завершено').length,
    };

    let html = `<div class="card"><h2>Заявки</h2>
        <div class="filter-tabs">
            <button class="filter-tab ${filter === 'all' ? 'active' : ''}" onclick="renderAdmin('all')">Все (${counts.all})</button>
            <button class="filter-tab ${filter === 'new' ? 'active' : ''}" onclick="renderAdmin('new')">Новые (${counts.new})</button>
            <button class="filter-tab ${filter === 'studying' ? 'active' : ''}" onclick="renderAdmin('studying')">Идет обучение (${counts.studying})</button>
            <button class="filter-tab ${filter === 'completed' ? 'active' : ''}" onclick="renderAdmin('completed')">Обучение завершено (${counts.completed})</button>
        </div>`;

    filtered.forEach(a => {
        html += `
            <div class="app-card">
                <div class="app-card-header">
                    <div><strong>${a.course_name}</strong> — ${a.full_name}</div>
                    <span class="status-badge status-${statusClass(a.status)}">${a.status}</span>
                </div>
                <div class="app-card-meta">Дата: ${a.start_date} | Оплата: ${a.payment_method}</div>
                ${a.comment ? `<div class="comment-box">Комментарий клиента: ${a.comment}</div>` : ''}
                ${a.review ? `<div class="review-box">Отзыв: ${a.review}</div>` : ''}
                ${a.status === 'Новая' ? `
                    <div class="app-card-actions">
                        <button onclick="changeStatus(${a.id}, 'Идет обучение')" class="btn btn-success">Начать обучение</button>
                        <button onclick="changeStatus(${a.id}, 'Отклонена')" class="btn btn-danger">Отклонить</button>
                    </div>
                ` : ''}
                ${a.status === 'Идет обучение' ? `
                    <div class="app-card-actions">
                        <button onclick="changeStatus(${a.id}, 'Обучение завершено')" class="btn btn-success">Завершить обучение</button>
                    </div>
                ` : ''}
            </div>
        `;
    });
    html += `</div>`;
    buildLayout(adminSidebarLinks(), html);
}

async function changeStatus(id, status) {
    await apiRequest(`/applications/admin/${id}/status`, 'PATCH', { status });
    renderAdmin(currentFilter);
}

function statusClass(status) {
    if (status === 'Новая') return 'new';
    if (status === 'Идет обучение') return 'ok';
    if (status === 'Обучение завершено') return 'completed';
    if (status === 'Отклонена') return 'bad';
    return 'new';
}

loadUser();
if (currentUser?.is_admin) renderAdmin();
else if (currentUser) renderUserDashboard();
else renderHome();