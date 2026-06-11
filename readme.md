# Портал «Корочки.есть» — КОД 09.02.07-3-2026

## Технологический стек
- Node.js + Express
- PostgreSQL + pg
- bcrypt (хеширование паролей)
- Vanilla JS (SPA)

Программа	Где скачать	Зачем
Node.js	https://nodejs.org/	Для запуска JavaScript на сервере
PostgreSQL	https://www.postgresql.org/download/windows/	База данных
VS Code	https://code.visualstudio.com/	Редактор кода (уже есть)


## Полная инструкция по запуску
npm install bootstrap

npm install jsonwebtoken

# установка всех зависимотстей: 
npm install express pg dotenv bcrypt cors jsonwebtoken

npm install nodemon --save-dev

Проверьте, что всё установилось:
ls node_modules
# Должны увидеть папки: express, pg, dotenv, bcrypt, cors, jsonwebtoken, nodemon

### Проверка установкиПосле выполнения команд обязательно проверьте, что всё встало корректно:
node -v
npm -v

### Настройка PostgreSQL Bash
# Проверьте, запущен ли PostgreSQL
sc query postgresql-16

# Если НЕ запущен, запустите через Пуск:
# Пуск → PostgreSQL → pgAdmin → запустить сервер

PostgreSQL (утилита psql)Если вы используете PostgreSQL, подключитесь с помощью встроенной утилиты psql.Стандартная команда:
psql -U имя_пользователя -d имя_базы

Пример для локальной БД (пользователь postgres):
psql -U postgres

Выход из интерфейса: введите \q и нажмите Enter.

# Создаём базу данных
CREATE DATABASE имя_базы;
CREATE DATABASE korochki_db;

После этого переключитесь на созданную базу данных командой:
\c korochki_db

6. Создание таблиц Bash
-- Удаляем старые таблицы (если есть)
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS users;

-- Таблица пользователей
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    login VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица заявок
CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    course_name VARCHAR(200) NOT NULL,
    start_date DATE NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'Новая',
    comment TEXT,
    review TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Создаем индексы для быстрого поиска
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_users_login ON users(login);

-- Создаем тестового пользователя
-- Пароль: 12345678 (временно, потом заменим)
INSERT INTO users (login, password_hash, full_name, phone, email, is_admin) 
VALUES ('testuser', 'temp_hash', 'Тестовый Пользователь', '8(999)123-45-67', 'test@test.ru', FALSE)
ON CONFLICT (login) DO NOTHING;

-- Создаем администратора
-- Пароль: Admin123 (временно)
INSERT INTO users (login, password_hash, full_name, phone, email, is_admin) 
VALUES ('Admin', 'temp_hash', 'Администратор', '8(999)000-00-00', 'admin@korochki.est', TRUE)
ON CONFLICT (login) DO NOTHING;

-- Посмотрим результат
SELECT * FROM users;

Чтобы посмотреть на созданные таблицы, введите команду:
\dt

Выход из интерфейса: введите \q и нажмите Enter.


7. Запуск сервера Bash
node app.js

psql -U postgres -d korochki_db -c "UPDATE users SET is_admin = true WHERE login = 'Admin';"
# или с автоперезапуском:
npm run dev
Сервер будет доступен по адресу: http://localhost:3000

Логины для тестирования:

Администратор: Admin / KorokNET
Обычные пользователи — регистрируются самостоятельно.

DB_USER=postgres
DB_PASSWORD=admin
DB_HOST=localhost
DB_PORT=5432
DB_NAME=korochki_db
PORT=3000
JWT_SECRET=15d9910dc961fa07ce17a5b63ed2e912032982af941df3e858dadb807a716e40
JWT_EXPIRES=24h