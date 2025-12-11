# Гибридная система управления библиотекой

## Цель
Разработать систему, в которой:
- **Легаси-часть (PHP + MySQL)** отвечает за учёт физических книг через SOAP.
- **Современная часть (Node.js + in-memory DB)** управляет цифровыми ресурсами через REST API.
- **Единый фронтенд** объединяет обе системы и отображает отчёт.

---

## Структура проекта

hybrid-library/
├── php/ # Легаси-система (PHP)
│ ├── db/init.sql # Скрипт инициализации БД
│ ├── soap-server.php # SOAP-сервер (реализует registerLoan и др.)
│ ├── admin.php # SOAP-клиент для тестирования
│ ├── report.php # Генератор XML-отчёта о просроченных выдачах
│ └── report.xsl # XSLT-преобразование для отчёта
│
├── node/ # Современный модуль (Node.js)
│ ├── server.js # Express-сервер, REST API
│ ├── soap-client.js # Вспомогательный модуль для вызова SOAP (резерв)
│ ├── loan-api.php # REST-адаптер для надёжной интеграции с PHP
│ └── models/ # Модели цифровых ресурсов (in-memory, как TinyDB)
│
└── frontend/ # Фронтенд (HTML + CSS + Vanilla JS)
├── index.html # Единый интерфейс с вкладками
├── style.css
└── script.js


---

## Запуск

1. **XAMPP**  
   - Запустите Apache и MySQL.
   - Импортируйте `php/db/init.sql` в phpMyAdmin - БД `library_legacy`.
   - Доступ к легаси:  
     - `http://localhost/hybrid-library/php/admin.php`  
     - `http://localhost/hybrid-library/php/report.php`

2. **Node.js**  
   ```bash
   cd node
   npm install
   npm run dev   # запуск localhost:3000

3. **Фронтенд**
Откройте в браузере:http://localhost:3000
Вкладки: Физические книги, Цифровые ресурсы, Отчёт
Выдача книг - обновляет статус в MySQL
Скачивание - увеличивает счётчик в памяти



