const PRACTICE_TASKS = [
  {
    "id": "01",
    "title": "Платные приёмы · список",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "prompt": "Покажите приёмы с ФИО врачей и пациентов. Выведите столбцы в порядке id, object_name, full_name, recorded_on, duration_minutes, total_kopecks, status. Отсортируйте от новых к старым по recorded_on, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE departments (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE doctors (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    specialty TEXT NOT NULL,\n    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT\n);\nCREATE TABLE patients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE visits (\n    id INTEGER PRIMARY KEY,\n    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,\n    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO departments VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES\n(1, 'Объект А', 'O01', 'Терапевт', 1),\n(2, 'Объект Б', 'O02', 'Терапевт', 2);\nINSERT INTO patients VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO visits\n    (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'performed'),\n       (2,1,1,'2026-10-31',3,30000,'performed'),\n       (3,1,2,'2026-11-01',1,20000,'performed'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.duration_minutes, f.total_kopecks, f.status\nFROM visits AS f\nJOIN doctors AS o ON o.id = f.doctor_id\nJOIN patients AS u ON u.id = f.patient_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица visits хранит ссылки на объект (врач) и участника (пациент).",
      "skeleton": "SELECT … FROM visits AS f JOIN … ON … JOIN … ON … ORDER BY …;",
      "explanation": "Два соединения раскрывают оба внешних ключа. Дополнительная сортировка по id задаёт порядок при равных датах."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "source": {
      "label": "Практический вариант «Платные приёмы»",
      "href": "topic-09.html#practical-01"
    },
    "mode": "solve"
  },
  {
    "id": "02",
    "title": "Запись на курсы · отчёт за октябрь",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "prompt": "Найдите завершённые платные записи на обучение выбранного направления за октябрь 2026 года. Идентификатор группы — 1 (track_id), статус — finished, итоговая стоимость положительная. Верните все поля события из enrollments.",
    "schema": "CREATE TABLE tracks (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE courses (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    course_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT\n);\nCREATE TABLE students (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    student_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE enrollments (\n    id INTEGER PRIMARY KEY,\n    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,\n    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    study_hours INTEGER NOT NULL CHECK(typeof(study_hours) = 'integer' AND study_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO tracks VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES\n(1, 'Объект А', 'O01', 50000, 1),\n(2, 'Объект Б', 'O02', 50000, 2);\nINSERT INTO students VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO enrollments\n    (id, course_id, student_id, recorded_on, study_hours, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'finished'),\n       (2,1,1,'2026-10-31',3,30000,'finished'),\n       (3,1,2,'2026-11-01',1,20000,'finished'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT f.*\nFROM enrollments AS f\nJOIN courses AS o ON o.id = f.course_id\nWHERE o.track_id = 1 AND f.status = 'finished' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on < '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините события с таблицей объекта, чтобы получить группу. Проверьте обе границы октября.",
      "skeleton": "SELECT f.* FROM enrollments AS f JOIN … ON … WHERE … AND … AND …;",
      "explanation": "Первая дата входит в месяц, первое ноября исключается. Группа берётся из связанной таблицы, а статус и стоимость — из события."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Запись на курсы»",
      "href": "topic-09.html#practical-02"
    },
    "mode": "solve"
  },
  {
    "id": "03",
    "title": "Выдача книг · итоги по участникам",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "prompt": "Выберите читатели с не менее чем двумя завершёнными выдачами. Для каждого выведите id, full_name, количество событий и сумму поля fine_kopecks. Считайте события только со статусом returned.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE book_copies (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    author TEXT NOT NULL,\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE readers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    reader_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE loans (\n    id INTEGER PRIMARY KEY,\n    copy_id INTEGER NOT NULL REFERENCES book_copies(id) ON DELETE RESTRICT,\n    reader_id INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,\n    issued_on TEXT NOT NULL,\n    loan_days INTEGER NOT NULL CHECK(typeof(loan_days) = 'integer' AND loan_days > 0),\n    fine_kopecks INTEGER NOT NULL CHECK(typeof(fine_kopecks) = 'integer' AND fine_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'issued'\n        CHECK(status IN ('issued', 'returned', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES\n(1, 'Объект А', 'O01', 'Автор', 1),\n(2, 'Объект Б', 'O02', 'Автор', 2);\nINSERT INTO readers VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO loans\n    (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'returned'),\n       (2,1,1,'2026-10-31',3,30000,'returned'),\n       (3,1,2,'2026-11-01',1,20000,'returned'),\n       (4,2,2,'2026-10-19',1,0,'issued');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.fine_kopecks) AS amount_kopecks\nFROM readers AS u\nJOIN loans AS f ON f.reader_id = u.id\nWHERE f.status = 'returned'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Начните с участников (читатель) и соедините их с событиями. Число событий проверяется после группировки.",
      "skeleton": "SELECT …, COUNT(*), SUM(…) FROM … JOIN … ON … WHERE … GROUP BY … HAVING …;",
      "explanation": "WHERE оставляет нужный статус, GROUP BY собирает строки по участнику, HAVING оставляет тех, у кого не менее двух событий."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Выдача книг»",
      "href": "topic-09.html#practical-03"
    },
    "mode": "solve",
    "note": "Слайд 70 лекции 4–6 связывает HAVING с разбиением на группы. На слайде 71 уточнено: группы образует GROUP BY, а HAVING проверяет готовые группы."
  },
  {
    "id": "04",
    "title": "Продажи товаров · без событий",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "prompt": "Найдите покупатели без продаж. Выведите id и full_name. События любого статуса считаются существующими.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    sku TEXT NOT NULL UNIQUE,\n    current_price_kopecks INTEGER NOT NULL CHECK(typeof(current_price_kopecks)='integer' AND current_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE buyers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE sales (\n    id INTEGER PRIMARY KEY,\n    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,\n    buyer_id INTEGER NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    units INTEGER NOT NULL CHECK(typeof(units) = 'integer' AND units > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES\n(1, 'Объект А', 'O01', 50000, 1),\n(2, 'Объект Б', 'O02', 50000, 2);\nINSERT INTO buyers VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO sales\n    (id, product_id, buyer_id, recorded_on, units, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'completed'),\n       (2,1,1,'2026-10-31',3,30000,'completed'),\n       (3,1,2,'2026-11-01',1,20000,'completed'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT u.id, u.full_name\nFROM buyers AS u\nWHERE NOT EXISTS (SELECT 1 FROM sales AS f WHERE f.buyer_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Для каждого участника проверьте, есть ли хотя бы одна связанная строка.",
      "skeleton": "SELECT … FROM … AS u WHERE NOT EXISTS (SELECT 1 FROM … AS f WHERE …);",
      "explanation": "NOT EXISTS оставляет участника, если подзапрос по его идентификатору не нашёл ни одной строки."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Продажи товаров»",
      "href": "topic-09.html#practical-04"
    },
    "mode": "solve"
  },
  {
    "id": "05",
    "title": "Гостиница · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "prompt": "Найдите завершённые проживания стоимостью выше средней среди завершённых. Используйте одинаковый статус finished для отбора и расчёта средней. Выведите id события и total_kopecks.",
    "schema": "CREATE TABLE room_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE rooms (\n    id INTEGER PRIMARY KEY,\n    room_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    room_type_id INTEGER NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE guests (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    guest_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,\n    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,\n    arrival_on TEXT NOT NULL,\n    nights INTEGER NOT NULL CHECK(typeof(nights) = 'integer' AND nights > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO room_types VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES\n(1, '101', 50000, 1),\n(2, '102', 50000, 2);\nINSERT INTO guests VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO bookings\n    (id, room_id, guest_id, arrival_on, nights, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'finished'),\n       (2,1,1,'2026-10-31',3,30000,'finished'),\n       (3,1,2,'2026-11-01',1,20000,'finished'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM bookings AS f\nWHERE f.status = 'finished'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM bookings WHERE status = 'finished')\nORDER BY f.id;",
    "hints": {
      "clue": "Вычислите среднюю одним подзапросом по всем событиям нужного статуса.",
      "skeleton": "SELECT id, total_kopecks FROM bookings WHERE … AND total_kopecks > (SELECT AVG(…) FROM … WHERE …);",
      "explanation": "Внешняя выборка сравнивает стоимость события со средним только среди событий того же завершённого статуса."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Гостиница»",
      "href": "topic-09.html#practical-05"
    },
    "mode": "solve"
  },
  {
    "id": "06",
    "title": "Автосервис · список",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "prompt": "Покажите заказы с названиями услуг и ФИО клиентов. Выведите столбцы в порядке id, object_name, full_name, recorded_on, labor_hours, total_kopecks, status. Отсортируйте от новых к старым по recorded_on, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE work_orders (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES\n(1, 'Объект А', 'O01', 50000, 1),\n(2, 'Объект Б', 'O02', 50000, 2);\nINSERT INTO clients VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO work_orders\n    (id, service_id, client_id, recorded_on, labor_hours, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'completed'),\n       (2,1,1,'2026-10-31',3,30000,'completed'),\n       (3,1,2,'2026-11-01',1,20000,'completed'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.labor_hours, f.total_kopecks, f.status\nFROM work_orders AS f\nJOIN services AS o ON o.id = f.service_id\nJOIN clients AS u ON u.id = f.client_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица work_orders хранит ссылки на объект (услуга) и участника (клиент).",
      "skeleton": "SELECT … FROM work_orders AS f JOIN … ON … JOIN … ON … ORDER BY …;",
      "explanation": "Два соединения раскрывают оба внешних ключа. Дополнительная сортировка по id задаёт порядок при равных датах."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "source": {
      "label": "Практический вариант «Автосервис»",
      "href": "topic-09.html#practical-06"
    },
    "mode": "solve"
  },
  {
    "id": "07",
    "title": "Кинотеатр · отчёт за октябрь",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "prompt": "Найдите выкупленные брони на фильмы выбранного жанра за октябрь 2026 года. Идентификатор группы — 1 (genre_id), статус — purchased, итоговая стоимость положительная. Верните все поля события из ticket_bookings.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE films (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    film_code TEXT NOT NULL UNIQUE,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes)='integer' AND duration_minutes >= 0),\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE viewers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    viewer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE ticket_bookings (\n    id INTEGER PRIMARY KEY,\n    film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE RESTRICT,\n    viewer_id INTEGER NOT NULL REFERENCES viewers(id) ON DELETE RESTRICT,\n    booked_on TEXT NOT NULL,\n    tickets INTEGER NOT NULL CHECK(typeof(tickets) = 'integer' AND tickets > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'reserved'\n        CHECK(status IN ('reserved', 'purchased', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES\n(1, 'Объект А', 'O01', 110, 1),\n(2, 'Объект Б', 'O02', 110, 2);\nINSERT INTO viewers VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO ticket_bookings\n    (id, film_id, viewer_id, booked_on, tickets, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'purchased'),\n       (2,1,1,'2026-10-31',3,30000,'purchased'),\n       (3,1,2,'2026-11-01',1,20000,'purchased'),\n       (4,2,2,'2026-10-19',1,0,'reserved');",
    "reference": "SELECT f.*\nFROM ticket_bookings AS f\nJOIN films AS o ON o.id = f.film_id\nWHERE o.genre_id = 1 AND f.status = 'purchased' AND f.total_kopecks > 0\n  AND f.booked_on >= '2026-10-01' AND f.booked_on < '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините события с таблицей объекта, чтобы получить группу. Проверьте обе границы октября.",
      "skeleton": "SELECT f.* FROM ticket_bookings AS f JOIN … ON … WHERE … AND … AND …;",
      "explanation": "Первая дата входит в месяц, первое ноября исключается. Группа берётся из связанной таблицы, а статус и стоимость — из события."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Кинотеатр»",
      "href": "topic-09.html#practical-07"
    },
    "mode": "solve"
  },
  {
    "id": "08",
    "title": "Фитнес · итоги по участникам",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "prompt": "Выберите посетители с не менее чем двумя оплаченными абонементами. Для каждого выведите id, full_name, количество событий и сумму поля total_kopecks. Считайте события только со статусом paid_and_issued.",
    "schema": "CREATE TABLE directions (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tariffs (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tariff_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    direction_id INTEGER NOT NULL REFERENCES directions(id) ON DELETE RESTRICT\n);\nCREATE TABLE visitors (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    club_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE memberships (\n    id INTEGER PRIMARY KEY,\n    tariff_id INTEGER NOT NULL REFERENCES tariffs(id) ON DELETE RESTRICT,\n    visitor_id INTEGER NOT NULL REFERENCES visitors(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    valid_days INTEGER NOT NULL CHECK(typeof(valid_days) = 'integer' AND valid_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'applied'\n        CHECK(status IN ('applied', 'paid_and_issued', 'canceled'))\n);",
    "data": "INSERT INTO directions VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES\n(1, 'Объект А', 'O01', 50000, 1),\n(2, 'Объект Б', 'O02', 50000, 2);\nINSERT INTO visitors VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO memberships\n    (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'paid_and_issued'),\n       (2,1,1,'2026-10-31',3,30000,'paid_and_issued'),\n       (3,1,2,'2026-11-01',1,20000,'paid_and_issued'),\n       (4,2,2,'2026-10-19',1,0,'applied');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM visitors AS u\nJOIN memberships AS f ON f.visitor_id = u.id\nWHERE f.status = 'paid_and_issued'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Начните с участников (посетитель) и соедините их с событиями. Число событий проверяется после группировки.",
      "skeleton": "SELECT …, COUNT(*), SUM(…) FROM … JOIN … ON … WHERE … GROUP BY … HAVING …;",
      "explanation": "WHERE оставляет нужный статус, GROUP BY собирает строки по участнику, HAVING оставляет тех, у кого не менее двух событий."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Фитнес»",
      "href": "topic-09.html#practical-08"
    },
    "mode": "solve",
    "note": "Слайд 70 лекции 4–6 связывает HAVING с разбиением на группы. На слайде 71 уточнено: группы образует GROUP BY, а HAVING проверяет готовые группы."
  },
  {
    "id": "09",
    "title": "Туризм · без событий",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "prompt": "Найдите туристы без заявок. Выведите id и full_name. События любого статуса считаются существующими.",
    "schema": "CREATE TABLE countries (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tours (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tour_code TEXT NOT NULL UNIQUE,\n    person_price_kopecks INTEGER NOT NULL CHECK(typeof(person_price_kopecks)='integer' AND person_price_kopecks >= 0),\n    countrie_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE RESTRICT\n);\nCREATE TABLE tourists (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    tourist_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE applications (\n    id INTEGER PRIMARY KEY,\n    tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE RESTRICT,\n    tourist_id INTEGER NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    participants INTEGER NOT NULL CHECK(typeof(participants) = 'integer' AND participants > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'submitted'\n        CHECK(status IN ('submitted', 'confirmed_and_paid', 'canceled'))\n);",
    "data": "INSERT INTO countries VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES\n(1, 'Объект А', 'O01', 50000, 1),\n(2, 'Объект Б', 'O02', 50000, 2);\nINSERT INTO tourists VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO applications\n    (id, tour_id, tourist_id, recorded_on, participants, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'confirmed_and_paid'),\n       (2,1,1,'2026-10-31',3,30000,'confirmed_and_paid'),\n       (3,1,2,'2026-11-01',1,20000,'confirmed_and_paid'),\n       (4,2,2,'2026-10-19',1,0,'submitted');",
    "reference": "SELECT u.id, u.full_name\nFROM tourists AS u\nWHERE NOT EXISTS (SELECT 1 FROM applications AS f WHERE f.tourist_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Для каждого участника проверьте, есть ли хотя бы одна связанная строка.",
      "skeleton": "SELECT … FROM … AS u WHERE NOT EXISTS (SELECT 1 FROM … AS f WHERE …);",
      "explanation": "NOT EXISTS оставляет участника, если подзапрос по его идентификатору не нашёл ни одной строки."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Туризм»",
      "href": "topic-09.html#practical-09"
    },
    "mode": "solve"
  },
  {
    "id": "10",
    "title": "Ветеринарная клиника · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "prompt": "Найдите проведённые посещения стоимостью выше средней среди проведённых. Используйте одинаковый статус performed для отбора и расчёта средней. Выведите id события и total_kopecks.",
    "schema": "CREATE TABLE species (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE animals (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    vet_card TEXT NOT NULL UNIQUE,\n    birth_year INTEGER NOT NULL CHECK(typeof(birth_year)='integer' AND birth_year >= 0),\n    species_id INTEGER NOT NULL REFERENCES species(id) ON DELETE RESTRICT\n);\nCREATE TABLE vets (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,\n    vet_id INTEGER NOT NULL REFERENCES vets(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO species VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES\n(1, 'Объект А', 'O01', 2021, 1),\n(2, 'Объект Б', 'O02', 2021, 2);\nINSERT INTO vets VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO appointments\n    (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'performed'),\n       (2,1,1,'2026-10-31',3,30000,'performed'),\n       (3,1,2,'2026-11-01',1,20000,'performed'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM appointments AS f\nWHERE f.status = 'performed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM appointments WHERE status = 'performed')\nORDER BY f.id;",
    "hints": {
      "clue": "Вычислите среднюю одним подзапросом по всем событиям нужного статуса.",
      "skeleton": "SELECT id, total_kopecks FROM appointments WHERE … AND total_kopecks > (SELECT AVG(…) FROM … WHERE …);",
      "explanation": "Внешняя выборка сравнивает стоимость события со средним только среди событий того же завершённого статуса."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Ветеринарная клиника»",
      "href": "topic-09.html#practical-10"
    },
    "mode": "solve"
  },
  {
    "id": "11",
    "title": "Прокат · список",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "prompt": "Покажите операции с названиями оборудования и ФИО клиентов. Выведите столбцы в порядке id, object_name, full_name, started_on, rental_days, total_kopecks, status. Отсортируйте от новых к старым по started_on, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE equipment_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE equipment (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    equipment_type_id INTEGER NOT NULL REFERENCES equipment_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE rentals (\n    id INTEGER PRIMARY KEY,\n    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    started_on TEXT NOT NULL,\n    rental_days INTEGER NOT NULL CHECK(typeof(rental_days) = 'integer' AND rental_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO equipment_types VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES\n(1, 'Объект А', 'O01', 50000, 1),\n(2, 'Объект Б', 'O02', 50000, 2);\nINSERT INTO clients VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO rentals\n    (id, equipment_id, client_id, started_on, rental_days, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'completed'),\n       (2,1,1,'2026-10-31',3,30000,'completed'),\n       (3,1,2,'2026-11-01',1,20000,'completed'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.started_on, f.rental_days, f.total_kopecks, f.status\nFROM rentals AS f\nJOIN equipment AS o ON o.id = f.equipment_id\nJOIN clients AS u ON u.id = f.client_id\nORDER BY f.started_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица rentals хранит ссылки на объект (оборудование) и участника (клиент).",
      "skeleton": "SELECT … FROM rentals AS f JOIN … ON … JOIN … ON … ORDER BY …;",
      "explanation": "Два соединения раскрывают оба внешних ключа. Дополнительная сортировка по id задаёт порядок при равных датах."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "source": {
      "label": "Практический вариант «Прокат»",
      "href": "topic-09.html#practical-11"
    },
    "mode": "solve"
  },
  {
    "id": "12",
    "title": "Салон красоты · отчёт за октябрь",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "prompt": "Найдите выполненные платные записи выбранной категории услуг за октябрь 2026 года. Идентификатор группы — 1 (category_id), статус — completed, итоговая стоимость положительная. Верните все поля события из appointments.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES\n(1, 'Объект А', 'O01', 50000, 1),\n(2, 'Объект Б', 'O02', 50000, 2);\nINSERT INTO clients VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO appointments\n    (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'completed'),\n       (2,1,1,'2026-10-31',3,30000,'completed'),\n       (3,1,2,'2026-11-01',1,20000,'completed'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT f.*\nFROM appointments AS f\nJOIN services AS o ON o.id = f.service_id\nWHERE o.category_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on < '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините события с таблицей объекта, чтобы получить группу. Проверьте обе границы октября.",
      "skeleton": "SELECT f.* FROM appointments AS f JOIN … ON … WHERE … AND … AND …;",
      "explanation": "Первая дата входит в месяц, первое ноября исключается. Группа берётся из связанной таблицы, а статус и стоимость — из события."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Салон красоты»",
      "href": "topic-09.html#practical-12"
    },
    "mode": "solve"
  },
  {
    "id": "13",
    "title": "Доставка · итоги по участникам",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "prompt": "Выберите клиенты с не менее чем двумя выполненными заказами. Для каждого выведите id, full_name, количество событий и сумму поля total_kopecks. Считайте события только со статусом completed.",
    "schema": "CREATE TABLE districts (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE couriers (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE deliveries (\n    id INTEGER PRIMARY KEY,\n    courier_id INTEGER NOT NULL REFERENCES couriers(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    delivery_address TEXT NOT NULL,\n    parcels INTEGER NOT NULL CHECK(typeof(parcels) = 'integer' AND parcels > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO districts VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES\n(1, 'Объект А', 'O01', 1),\n(2, 'Объект Б', 'O02', 2);\nINSERT INTO clients VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO deliveries\n    (id, courier_id, client_id, recorded_on, parcels, total_kopecks, status, delivery_address)\nVALUES (1,1,1,'2026-10-01',2,10000,'completed', 'Учебное значение'),\n       (2,1,1,'2026-10-31',3,30000,'completed', 'Учебное значение'),\n       (3,1,2,'2026-11-01',1,20000,'completed', 'Учебное значение'),\n       (4,2,2,'2026-10-19',1,0,'planned', 'Учебное значение');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN deliveries AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Начните с участников (клиент) и соедините их с событиями. Число событий проверяется после группировки.",
      "skeleton": "SELECT …, COUNT(*), SUM(…) FROM … JOIN … ON … WHERE … GROUP BY … HAVING …;",
      "explanation": "WHERE оставляет нужный статус, GROUP BY собирает строки по участнику, HAVING оставляет тех, у кого не менее двух событий."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Доставка»",
      "href": "topic-09.html#practical-13"
    },
    "mode": "solve",
    "note": "Слайд 70 лекции 4–6 связывает HAVING с разбиением на группы. На слайде 71 уточнено: группы образует GROUP BY, а HAVING проверяет готовые группы."
  },
  {
    "id": "14",
    "title": "Ремонт техники · без событий",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "prompt": "Найдите клиенты без заявок. Выведите id и full_name. События любого статуса считаются существующими.",
    "schema": "CREATE TABLE device_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE devices (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    model TEXT NOT NULL,\n    device_type_id INTEGER NOT NULL REFERENCES device_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE repairs (\n    id INTEGER PRIMARY KEY,\n    device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    requested_on TEXT NOT NULL,\n    fault_description TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO device_types VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES\n(1, 'Объект А', 'O01', 'Модель А', 1),\n(2, 'Объект Б', 'O02', 'Модель А', 2);\nINSERT INTO clients VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO repairs\n    (id, device_id, client_id, requested_on, labor_hours, total_kopecks, status, fault_description)\nVALUES (1,1,1,'2026-10-01',2,10000,'completed', 'Учебное значение'),\n       (2,1,1,'2026-10-31',3,30000,'completed', 'Учебное значение'),\n       (3,1,2,'2026-11-01',1,20000,'completed', 'Учебное значение'),\n       (4,2,2,'2026-10-19',1,0,'planned', 'Учебное значение');",
    "reference": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM repairs AS f WHERE f.client_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Для каждого участника проверьте, есть ли хотя бы одна связанная строка.",
      "skeleton": "SELECT … FROM … AS u WHERE NOT EXISTS (SELECT 1 FROM … AS f WHERE …);",
      "explanation": "NOT EXISTS оставляет участника, если подзапрос по его идентификатору не нашёл ни одной строки."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Ремонт техники»",
      "href": "topic-09.html#practical-14"
    },
    "mode": "solve"
  },
  {
    "id": "15",
    "title": "Фотостудия · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "prompt": "Найдите завершённые бронирования стоимостью выше средней среди завершённых. Используйте одинаковый статус completed для отбора и расчёта средней. Выведите id события и total_kopecks.",
    "schema": "CREATE TABLE hall_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE halls (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    hall_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    hall_type_id INTEGER NOT NULL REFERENCES hall_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    rental_hours INTEGER NOT NULL CHECK(typeof(rental_hours) = 'integer' AND rental_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO hall_types VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES\n(1, 'Объект А', 'O01', 50000, 1),\n(2, 'Объект Б', 'O02', 50000, 2);\nINSERT INTO clients VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO bookings\n    (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'completed'),\n       (2,1,1,'2026-10-31',3,30000,'completed'),\n       (3,1,2,'2026-11-01',1,20000,'completed'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM bookings AS f\nWHERE f.status = 'completed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM bookings WHERE status = 'completed')\nORDER BY f.id;",
    "hints": {
      "clue": "Вычислите среднюю одним подзапросом по всем событиям нужного статуса.",
      "skeleton": "SELECT id, total_kopecks FROM bookings WHERE … AND total_kopecks > (SELECT AVG(…) FROM … WHERE …);",
      "explanation": "Внешняя выборка сравнивает стоимость события со средним только среди событий того же завершённого статуса."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Практический вариант «Фотостудия»",
      "href": "topic-09.html#practical-15"
    },
    "mode": "solve"
  },
  {
    "id": "16",
    "title": "Типография · список",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "prompt": "Покажите заказы с названиями продукции и заказчиков. Выведите столбцы в порядке id, object_name, full_name, recorded_on, copies, total_kopecks, status. Отсортируйте от новых к старым по recorded_on, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE print_products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    product_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE customers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    customer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE print_orders (\n    id INTEGER PRIMARY KEY,\n    print_product_id INTEGER NOT NULL REFERENCES print_products(id) ON DELETE RESTRICT,\n    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    copies INTEGER NOT NULL CHECK(typeof(copies) = 'integer' AND copies > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES (1,'Группа А'), (2,'Группа Б');\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES\n(1, 'Объект А', 'O01', 5000, 1),\n(2, 'Объект Б', 'O02', 5000, 2);\nINSERT INTO customers VALUES\n    (1,'Участник А','U01','+70000000001'),\n    (2,'Участник Б','U02','+70000000002'),\n    (3,'Без записей','U03',NULL);\nINSERT INTO print_orders\n    (id, print_product_id, customer_id, recorded_on, copies, total_kopecks, status)\nVALUES (1,1,1,'2026-10-01',2,10000,'completed'),\n       (2,1,1,'2026-10-31',3,30000,'completed'),\n       (3,1,2,'2026-11-01',1,20000,'completed'),\n       (4,2,2,'2026-10-19',1,0,'planned');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.copies, f.total_kopecks, f.status\nFROM print_orders AS f\nJOIN print_products AS o ON o.id = f.print_product_id\nJOIN customers AS u ON u.id = f.customer_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица print_orders хранит ссылки на объект (продукция) и участника (заказчик).",
      "skeleton": "SELECT … FROM print_orders AS f JOIN … ON … JOIN … ON … ORDER BY …;",
      "explanation": "Два соединения раскрывают оба внешних ключа. Дополнительная сортировка по id задаёт порядок при равных датах."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "source": {
      "label": "Практический вариант «Типография»",
      "href": "topic-09.html#practical-16"
    },
    "mode": "solve"
  },
  {
    "id": "17",
    "title": "Книги в одном чеке",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "prompt": "Покажите позиции продажи 101. Верните sale_id, название книги (title) и количество (quantity).",
    "schema": "CREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Sales(sale_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL REFERENCES Buyers);\nCREATE TABLE Books(book_id INTEGER PRIMARY KEY, title TEXT NOT NULL);\nCREATE TABLE SaleItems(sale_id INTEGER NOT NULL REFERENCES Sales, book_id INTEGER NOT NULL REFERENCES Books, quantity INTEGER NOT NULL CHECK(quantity>0), PRIMARY KEY(sale_id,book_id));",
    "data": "INSERT INTO Buyers VALUES (1,'Иванов'),(2,'Иванов');\nINSERT INTO Sales VALUES (101,1),(102,2);\nINSERT INTO Books VALUES (10,'SQL'),(11,'ER');\nINSERT INTO SaleItems VALUES (101,10,2),(101,11,1),(102,10,1);",
    "reference": "SELECT sale_id,title,quantity FROM SaleItems JOIN Books USING(book_id) WHERE sale_id=101 ORDER BY book_id;",
    "hints": {
      "clue": "Название книги находится в справочнике Books.",
      "skeleton": "SELECT … FROM SaleItems JOIN Books ON … WHERE …;",
      "explanation": "Идентификатор книги связывает позицию со справочником. WHERE оставляет нужную продажу."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 1",
      "href": "topic-09.html#situation-01"
    },
    "mode": "solve"
  },
  {
    "id": "18",
    "title": "Заказы с нарушенной ссылкой",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "prompt": "В LegacyOrders найдите заказы без существующего покупателя в Customers. Верните order_id, включая заказы с NULL в customer_id.",
    "schema": "CREATE TABLE Customers(customer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE LegacyOrders(order_id INTEGER PRIMARY KEY, customer_id INTEGER);",
    "data": "INSERT INTO Customers VALUES (1,'Иванов'),(2,'Петров'),(3,'Сидорова');\nINSERT INTO LegacyOrders VALUES (101,1),(102,9),(103,NULL);",
    "reference": "SELECT o.order_id FROM LegacyOrders o LEFT JOIN Customers c USING(customer_id) WHERE c.customer_id IS NULL ORDER BY o.order_id;",
    "hints": {
      "clue": "LEFT JOIN сохранит строку заказа даже при отсутствии покупателя.",
      "skeleton": "SELECT o.order_id FROM LegacyOrders o LEFT JOIN Customers c ON … WHERE … IS NULL;",
      "explanation": "NULL в ключе правой стороны означает, что для заказа нет соответствующей строки покупателя."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 4",
      "href": "topic-09.html#situation-04"
    },
    "mode": "solve"
  },
  {
    "id": "19",
    "title": "Из списка товаров в строки позиций",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "prompt": "Соберите восстановленный список позиций. Выведите order_id, ФИО клиента, название товара и quantity.",
    "schema": "CREATE TABLE Customers(customer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Products(product_id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES Customers);\nCREATE TABLE OrderItems(order_id INTEGER NOT NULL REFERENCES Orders, product_id INTEGER NOT NULL REFERENCES Products, quantity INTEGER NOT NULL CHECK(quantity>0), PRIMARY KEY(order_id,product_id));",
    "data": "INSERT INTO Customers VALUES (1,'Иванов'),(2,'Петров');\nINSERT INTO Products VALUES (10,'Клавиатура'),(11,'Мышь');\nINSERT INTO Orders VALUES (101,1),(102,2);\nINSERT INTO OrderItems VALUES (101,10,2),(101,11,1),(102,11,3);",
    "reference": "SELECT order_id,full_name,name,quantity FROM Orders JOIN Customers USING(customer_id) JOIN OrderItems USING(order_id) JOIN Products USING(product_id) ORDER BY order_id,product_id;",
    "hints": {
      "clue": "Имя клиента и название товара находятся в разных таблицах.",
      "skeleton": "SELECT … FROM Orders JOIN Customers ON … JOIN OrderItems ON … JOIN Products ON …;",
      "explanation": "Заказ хранит ссылку на покупателя. Позиции относятся к заказу и ссылаются на товары."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 5",
      "href": "topic-09.html#situation-05"
    },
    "mode": "solve"
  },
  {
    "id": "20",
    "title": "Позиции заказа во второй нормальной форме",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "prompt": "Создайте OrderItems с полями order_id INTEGER, product_id INTEGER и quantity INTEGER. Все три поля обязательны. Первичный ключ — пара (order_id, product_id). Добавьте ссылки на Orders и Products и условие quantity > 0.",
    "schema": "CREATE TABLE Products(product_id INTEGER PRIMARY KEY, product_name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY);",
    "data": "INSERT INTO Products VALUES (10,'Клавиатура'),(11,'Мышь');\nINSERT INTO Orders VALUES (101),(102);",
    "reference": "CREATE TABLE OrderItems(order_id INTEGER NOT NULL REFERENCES Orders, product_id INTEGER NOT NULL REFERENCES Products, quantity INTEGER NOT NULL CHECK(quantity>0), PRIMARY KEY(order_id,product_id));",
    "hints": {
      "clue": "Количество относится к паре «заказ — товар», а название хранится в Products.",
      "skeleton": "CREATE TABLE OrderItems(order_id INTEGER …, product_id INTEGER …, quantity INTEGER …, PRIMARY KEY(…));",
      "explanation": "Ключ по паре запрещает повтор позиции. Внешние ключи проверяют существование заказа и товара, CHECK — положительность количества."
    },
    "check": {
      "type": "schema",
      "tables": [
        "OrderItems"
      ],
      "probes": [
        {
          "sql": "INSERT INTO OrderItems(order_id,product_id,quantity) VALUES (101,10,2);"
        },
        {
          "sql": "INSERT INTO OrderItems(order_id,product_id,quantity) VALUES (101,10,2),(101,10,1);",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO OrderItems(order_id,product_id,quantity) VALUES (101,99,2);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO OrderItems(order_id,product_id,quantity) VALUES (101,10,0);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO OrderItems(order_id,product_id,quantity) VALUES (101,10,NULL);",
          "error": "NOT NULL"
        }
      ]
    },
    "source": {
      "label": "Ситуация № 6",
      "href": "topic-09.html#situation-06"
    },
    "mode": "solve"
  },
  {
    "id": "21",
    "title": "Переименование отдела",
    "topic": "UPDATE",
    "difficulty": "Начальная",
    "prompt": "Переименуйте отдел 10 в «Главный склад». Сотрудников не изменяйте.",
    "schema": "CREATE TABLE Departments(department_id INTEGER PRIMARY KEY, department_name TEXT NOT NULL);\nCREATE TABLE Employees(employee_id INTEGER PRIMARY KEY, employee_name TEXT NOT NULL, department_id INTEGER NOT NULL REFERENCES Departments);",
    "data": "INSERT INTO Departments VALUES (10,'Склад');\nINSERT INTO Employees VALUES (1,'Иванов',10),(2,'Петров',10);\nINSERT INTO Departments VALUES (20,'Продажи');",
    "reference": "UPDATE Departments SET department_name='Главный склад' WHERE department_id=10;",
    "hints": {
      "clue": "Название отдела хранится в Departments один раз.",
      "skeleton": "UPDATE Departments SET … WHERE …;",
      "explanation": "UPDATE выбирает отдел по его первичному ключу. Связи сотрудников с отделом сохраняются."
    },
    "check": {
      "type": "state",
      "observations": [
        "SELECT * FROM Departments ORDER BY department_id;",
        "SELECT * FROM Employees ORDER BY employee_id;"
      ]
    },
    "source": {
      "label": "Ситуация № 7",
      "href": "topic-09.html#situation-07"
    },
    "mode": "solve"
  },
  {
    "id": "22",
    "title": "Цена и ISBN книги",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "prompt": "Создайте Books с book_id INTEGER как первичным ключом, обязательным title TEXT и обязательным уникальным isbn TEXT. Поле price_kopecks INTEGER обязательно, хранит положительную цену в целых копейках и отклоняет дробные значения.",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE Books(book_id INTEGER PRIMARY KEY, isbn TEXT NOT NULL UNIQUE, title TEXT NOT NULL, price_kopecks INTEGER NOT NULL CHECK(typeof(price_kopecks)='integer' AND price_kopecks>0));",
    "hints": {
      "clue": "ISBN нужен как текстовое обозначение. У цены проверьте тип хранения и нижнюю границу.",
      "skeleton": "CREATE TABLE Books(book_id INTEGER …, isbn TEXT …, title TEXT …, price_kopecks INTEGER … CHECK(…));",
      "explanation": "UNIQUE вместе с NOT NULL защищает ISBN. INTEGER в SQLite задаёт предпочтение типа, поэтому CHECK с typeof проверяет и дробные значения."
    },
    "check": {
      "type": "schema",
      "tables": [
        "Books"
      ],
      "probes": [
        {
          "sql": "INSERT INTO Books(book_id,isbn,title,price_kopecks) VALUES (1,'9780000000001','SQL',1099);"
        },
        {
          "sql": "INSERT INTO Books(book_id,isbn,title,price_kopecks) VALUES (1,'X','SQL',100),(2,'X','ER',200);",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO Books(book_id,isbn,title,price_kopecks) VALUES (1,NULL,'SQL',100);",
          "error": "NOT NULL"
        },
        {
          "sql": "INSERT INTO Books(book_id,isbn,title,price_kopecks) VALUES (1,'X','SQL',0);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO Books(book_id,isbn,title,price_kopecks) VALUES (1,'X','SQL',1.5);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO Books(book_id,isbn,title,price_kopecks) VALUES (1,'X','SQL',NULL);",
          "error": "NOT NULL"
        }
      ]
    },
    "source": {
      "label": "Ситуация № 8",
      "href": "topic-09.html#situation-08"
    },
    "mode": "solve",
    "note": "Слайд 24 лекции 4–6 называет DECIMAL аналогом FLOAT. Для точного хранения до копеек в этой задаче SQLite используется целое число."
  },
  {
    "id": "23",
    "title": "Число заказов, включая ноль",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "prompt": "Покажите идентификатор каждого покупателя и количество его заказов. Покупатели без заказов тоже должны попасть в результат с нулём.",
    "schema": "CREATE TABLE Customers(customer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES Customers);",
    "data": "INSERT INTO Customers VALUES (1,'Иванов'),(2,'Петров'),(3,'Сидорова');\nINSERT INTO Orders VALUES (101,1),(102,1),(103,2);",
    "reference": "SELECT c.customer_id, COUNT(o.order_id) AS orders FROM Customers c LEFT JOIN Orders o USING(customer_id) GROUP BY c.customer_id ORDER BY c.customer_id;",
    "hints": {
      "clue": "При соединении сохраните строку покупателя. Подсчитайте ключ заказов, а не строки после соединения.",
      "skeleton": "SELECT c.customer_id, COUNT(…) FROM Customers c LEFT JOIN Orders o ON … GROUP BY …;",
      "explanation": "LEFT JOIN даёт покупателю без заказов строку с NULL справа. COUNT(o.order_id) её не учитывает."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 9",
      "href": "topic-09.html#situation-09"
    },
    "mode": "solve"
  },
  {
    "id": "24",
    "title": "Запись на несколько курсов",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "prompt": "Создайте Enrollments с двумя обязательными полями INTEGER: student_id и course_id. Поля ссылаются на Students и Courses. Повторную запись одной пары запретите составным первичным ключом в указанном порядке.",
    "schema": "CREATE TABLE Students(student_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Courses(course_id INTEGER PRIMARY KEY, title TEXT NOT NULL);",
    "data": "INSERT INTO Students VALUES (1,'Иванов'),(2,'Петров');\nINSERT INTO Courses VALUES (10,'SQL'),(11,'Python');",
    "reference": "CREATE TABLE Enrollments(student_id INTEGER NOT NULL REFERENCES Students, course_id INTEGER NOT NULL REFERENCES Courses, PRIMARY KEY(student_id,course_id));",
    "hints": {
      "clue": "Студент и курс связаны как многие ко многим. Ограничьте пару, а не каждое поле.",
      "skeleton": "CREATE TABLE Enrollments(student_id INTEGER … REFERENCES …, course_id INTEGER … REFERENCES …, PRIMARY KEY(…));",
      "explanation": "Два FK проверяют родителей. Составной ключ позволяет и несколько курсов студента, и несколько студентов на курсе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "Enrollments"
      ],
      "probes": [
        {
          "sql": "INSERT INTO Enrollments(student_id,course_id) VALUES (1,10),(1,11),(2,10);"
        },
        {
          "sql": "INSERT INTO Enrollments(student_id,course_id) VALUES (1,10),(1,10);",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO Enrollments(student_id,course_id) VALUES (9,10);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO Enrollments(student_id,course_id) VALUES (1,99);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO Enrollments(student_id,course_id) VALUES (1,NULL);",
          "error": "NOT NULL"
        }
      ]
    },
    "source": {
      "label": "Ситуация № 10",
      "href": "topic-09.html#situation-10"
    },
    "mode": "solve"
  },
  {
    "id": "25",
    "title": "Повторные позиции одного чека",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "prompt": "Строки LegacyItems отражают действительные количества, даже если пара «продажа — книга» повторилась. Верните sale_id, book_id и суммарное количество для каждой пары.",
    "schema": "CREATE TABLE LegacyItems(sale_id INTEGER, book_id INTEGER, quantity INTEGER);",
    "data": "INSERT INTO LegacyItems VALUES (101,10,2),(102,10,1),(101,10,1);",
    "reference": "SELECT sale_id, book_id, SUM(quantity) FROM LegacyItems GROUP BY sale_id, book_id;",
    "hints": {
      "clue": "Одна группа соответствует паре идентификаторов.",
      "skeleton": "SELECT sale_id, book_id, SUM(…) FROM LegacyItems GROUP BY …;",
      "explanation": "Группировка по обоим идентификаторам сохраняет отдельные чеки. SUM складывает количества внутри пары."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 11",
      "href": "topic-09.html#situation-11"
    },
    "mode": "solve"
  },
  {
    "id": "26",
    "title": "Обязательный отдел сотрудника",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "prompt": "Создайте Employees с employee_id INTEGER PRIMARY KEY, обязательными employee_name TEXT и department_id INTEGER. Каждый сотрудник относится к существующему Departments. В одном отделе могут быть несколько сотрудников.",
    "schema": "CREATE TABLE Departments(department_id INTEGER PRIMARY KEY, department_name TEXT NOT NULL);",
    "data": "INSERT INTO Departments VALUES (1,'Склад');",
    "reference": "CREATE TABLE Employees(employee_id INTEGER PRIMARY KEY, employee_name TEXT NOT NULL, department_id INTEGER NOT NULL REFERENCES Departments);",
    "hints": {
      "clue": "Внешний ключ для 1:N ставят на стороне N.",
      "skeleton": "CREATE TABLE Employees(employee_id INTEGER …, employee_name TEXT …, department_id INTEGER … REFERENCES …);",
      "explanation": "Внешний ключ хранится у сотрудника. NOT NULL запрещает пропуск, а department_id может повторяться."
    },
    "check": {
      "type": "schema",
      "tables": [
        "Employees"
      ],
      "probes": [
        {
          "sql": "INSERT INTO Employees(employee_id,employee_name,department_id) VALUES (1,'Иванов',1),(2,'Петров',1);"
        },
        {
          "sql": "INSERT INTO Employees(employee_id,employee_name,department_id) VALUES (1,'Иванов',9);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO Employees(employee_id,employee_name,department_id) VALUES (1,'Иванов',NULL);",
          "error": "NOT NULL"
        }
      ]
    },
    "source": {
      "label": "Ситуация № 12",
      "href": "topic-09.html#situation-12"
    },
    "mode": "solve"
  },
  {
    "id": "27",
    "title": "Новая запись на курс",
    "topic": "INSERT",
    "difficulty": "Начальная",
    "prompt": "Запишите студента 2 на курс 11. Сохраните все существующие записи.",
    "schema": "CREATE TABLE Students(student_id INTEGER PRIMARY KEY);\nCREATE TABLE Courses(course_id INTEGER PRIMARY KEY);\nCREATE TABLE Enrollments(student_id INTEGER NOT NULL REFERENCES Students, course_id INTEGER NOT NULL REFERENCES Courses, PRIMARY KEY(student_id,course_id));",
    "data": "INSERT INTO Students VALUES (1),(2);\nINSERT INTO Courses VALUES (10),(11);\nINSERT INTO Enrollments VALUES (1,10),(1,11),(2,10);",
    "reference": "INSERT INTO Enrollments(student_id, course_id) VALUES (2,11);",
    "hints": {
      "clue": "Одна запись соответствует одной паре идентификаторов.",
      "skeleton": "INSERT INTO Enrollments(student_id, course_id) VALUES (…, …);",
      "explanation": "INSERT добавляет одну пару. Существующие зачисления и обе родительские таблицы остаются прежними."
    },
    "check": {
      "type": "state",
      "observations": [
        "SELECT * FROM Enrollments ORDER BY student_id,course_id;",
        "SELECT * FROM Students ORDER BY student_id;",
        "SELECT * FROM Courses ORDER BY course_id;"
      ]
    },
    "source": {
      "label": "Ситуация № 13",
      "href": "topic-09.html#situation-13"
    },
    "mode": "solve"
  },
  {
    "id": "28",
    "title": "Проверка каскадного удаления",
    "topic": "Каскадное удаление",
    "difficulty": "Средняя",
    "prompt": "Учебная схема использует ON DELETE CASCADE на двух связях. Удалите только покупателя 1. Продажи и позиции покупателя 2 должны остаться.",
    "schema": "CREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)));\nCREATE TABLE Sales(sale_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL REFERENCES Buyers ON DELETE CASCADE);\nCREATE TABLE SaleItems(item_id INTEGER PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES Sales ON DELETE CASCADE);",
    "data": "INSERT INTO Buyers(buyer_id) VALUES (1);\nINSERT INTO Sales VALUES (101,1);\nINSERT INTO SaleItems VALUES (1001,101);\nINSERT INTO Buyers(buyer_id) VALUES (2);\nINSERT INTO Sales VALUES (102,2);\nINSERT INTO SaleItems VALUES (1002,102);",
    "reference": "DELETE FROM Buyers WHERE buyer_id=1;",
    "hints": {
      "clue": "При включённых внешних ключах из Sales и SaleItems удалятся связанные строки.",
      "skeleton": "DELETE FROM Buyers WHERE …;",
      "explanation": "Удаление родителя запускает оба каскада. WHERE сохраняет остальных покупателей и их историю."
    },
    "check": {
      "type": "state",
      "observations": [
        "SELECT * FROM Buyers ORDER BY buyer_id;",
        "SELECT * FROM Sales ORDER BY sale_id;",
        "SELECT * FROM SaleItems ORDER BY item_id;"
      ]
    },
    "source": {
      "label": "Ситуация № 14",
      "href": "topic-09.html#situation-14"
    },
    "mode": "solve"
  },
  {
    "id": "29",
    "title": "Один действующий пропуск",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "prompt": "Создайте частичный уникальный индекс one_active_pass. Разрешите много старых записей active = 0, но только один действующий пропуск active = 1 на сотрудника.",
    "schema": "CREATE TABLE Employees(employee_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Passes(pass_id INTEGER PRIMARY KEY, employee_id INTEGER NOT NULL REFERENCES Employees, active INTEGER NOT NULL CHECK(active IN (0,1)));",
    "data": "INSERT INTO Employees VALUES (10,'Иванов');\nINSERT INTO Passes VALUES (1,10,0),(2,10,1);",
    "reference": "CREATE UNIQUE INDEX one_active_pass ON Passes(employee_id) WHERE active=1;",
    "hints": {
      "clue": "Уникальность должна проверяться только для строк действующих пропусков.",
      "skeleton": "CREATE UNIQUE INDEX one_active_pass ON Passes(…) WHERE …;",
      "explanation": "Частичный индекс включает только active = 1. Для остальных пропусков повтор employee_id допустим."
    },
    "check": {
      "type": "schema",
      "objects": [
        {
          "type": "index",
          "name": "one_active_pass"
        }
      ],
      "probes": [
        {
          "sql": "INSERT INTO Passes(pass_id,employee_id,active) VALUES (3,10,0);"
        },
        {
          "sql": "INSERT INTO Passes(pass_id,employee_id,active) VALUES (3,10,1);",
          "error": "UNIQUE"
        }
      ],
      "index": {
        "table": "Passes",
        "name": "one_active_pass",
        "fields": [
          "employee_id"
        ]
      }
    },
    "source": {
      "label": "Ситуация № 17",
      "href": "topic-09.html#situation-17"
    },
    "mode": "solve"
  },
  {
    "id": "30",
    "title": "Обязательное положительное количество",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "prompt": "Создайте Items(id INTEGER PRIMARY KEY, quantity INTEGER). Сделайте quantity обязательным и разрешите только целые числа больше нуля. Таблицу LegacyItems оставьте без изменений.",
    "schema": "CREATE TABLE LegacyItems(id INTEGER PRIMARY KEY, quantity INTEGER CHECK(quantity>0));",
    "data": "INSERT INTO LegacyItems VALUES (1,2),(2,NULL);",
    "reference": "CREATE TABLE Items(id INTEGER PRIMARY KEY, quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity>0));",
    "hints": {
      "clue": "CHECK сравнения сам по себе пропускает NULL. SQLite может сохранить дробь в обычном столбце INTEGER.",
      "skeleton": "CREATE TABLE Items(id INTEGER PRIMARY KEY, quantity INTEGER … CHECK(…));",
      "explanation": "NOT NULL запрещает отсутствие. CHECK проверяет, что значение целое и положительное."
    },
    "check": {
      "type": "schema",
      "tables": [
        "Items"
      ],
      "probes": [
        {
          "sql": "INSERT INTO Items(id,quantity) VALUES (1,2);"
        },
        {
          "sql": "INSERT INTO Items(id,quantity) VALUES (1,NULL);",
          "error": "NOT NULL"
        },
        {
          "sql": "INSERT INTO Items(id,quantity) VALUES (1,-1);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO Items(id,quantity) VALUES (1,1.5);",
          "error": "CHECK"
        }
      ]
    },
    "source": {
      "label": "Ситуация № 18",
      "href": "topic-09.html#situation-18"
    },
    "mode": "solve"
  },
  {
    "id": "31",
    "title": "Допустимый статус и DEFAULT",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "prompt": "Создайте Orders(order_id INTEGER PRIMARY KEY, status TEXT). Status обязателен и может иметь значения new и closed. При пропуске поля в INSERT подставляйте new.",
    "schema": "CREATE TABLE LegacyOrders(order_id INTEGER PRIMARY KEY, status TEXT DEFAULT 'new');",
    "data": "INSERT INTO LegacyOrders VALUES (101,'donee');",
    "reference": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY, status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','closed')));",
    "hints": {
      "clue": "Значение по умолчанию, обязательность и список допустимых значений — разные ограничения.",
      "skeleton": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY, status TEXT … DEFAULT '…' CHECK(…));",
      "explanation": "DEFAULT действует только при пропуске поля. CHECK отклоняет опечатки, NOT NULL отклоняет NULL."
    },
    "check": {
      "type": "schema",
      "tables": [
        "Orders"
      ],
      "probes": [
        {
          "sql": "INSERT INTO Orders(order_id) VALUES (1);",
          "query": "SELECT status FROM Orders WHERE order_id=1;",
          "result": [
            [
              "new"
            ]
          ]
        },
        {
          "sql": "INSERT INTO Orders(order_id,status) VALUES (1,'closed');"
        },
        {
          "sql": "INSERT INTO Orders(order_id,status) VALUES (1,'donee');",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO Orders(order_id,status) VALUES (1,NULL);",
          "error": "NOT NULL"
        }
      ]
    },
    "source": {
      "label": "Ситуация № 19",
      "href": "topic-09.html#situation-19"
    },
    "mode": "solve"
  },
  {
    "id": "32",
    "title": "Две самые дорогие книги",
    "topic": "ORDER BY",
    "difficulty": "Начальная",
    "prompt": "Выведите book_id двух самых дорогих книг. Сортируйте по price по убыванию и при равной цене по book_id по возрастанию.",
    "schema": "CREATE TABLE Books(book_id INTEGER PRIMARY KEY,title TEXT NOT NULL,price INTEGER NOT NULL);",
    "data": "INSERT INTO Books VALUES (1,'SQL',900),(2,'ER',900),(3,'HTML',500);\nINSERT INTO Books VALUES (0,'Буклет',100),(4,'Алгебра',900);",
    "reference": "SELECT book_id FROM Books ORDER BY price DESC,book_id ASC LIMIT 2;",
    "hints": {
      "clue": "Цена сама по себе не определяет порядок книг с одинаковой ценой.",
      "skeleton": "SELECT book_id FROM Books ORDER BY … DESC, … ASC LIMIT …;",
      "explanation": "Второе поле сортировки устраняет неоднозначность, LIMIT оставляет две строки."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "source": {
      "label": "Ситуация № 22",
      "href": "topic-09.html#situation-22"
    },
    "mode": "solve"
  },
  {
    "id": "33",
    "title": "Все регистрации из двух списков",
    "topic": "SELECT",
    "difficulty": "Начальная",
    "prompt": "Соберите из EventA и EventB один столбец email со всеми регистрациями, включая повторы.",
    "schema": "CREATE TABLE EventA(email TEXT NOT NULL);\nCREATE TABLE EventB(email TEXT NOT NULL);",
    "data": "INSERT INTO EventA VALUES ('a@x.ru'),('b@x.ru');\nINSERT INTO EventB VALUES ('b@x.ru'),('c@x.ru');",
    "reference": "SELECT email FROM EventA UNION ALL SELECT email FROM EventB ORDER BY email;",
    "hints": {
      "clue": "Обычный UNION удаляет совпавшие строки.",
      "skeleton": "SELECT email FROM EventA … SELECT email FROM EventB;",
      "explanation": "UNION ALL сохраняет обе регистрации общего адреса. Их нужно считать как две строки."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 23",
      "href": "topic-09.html#situation-23"
    },
    "mode": "solve"
  },
  {
    "id": "34",
    "title": "Представление для отчёта по приёмам",
    "topic": "Соединения",
    "difficulty": "Сложная",
    "prompt": "Создайте представление VisitReport со столбцами visit_id, seen_on, doctor, patient. Оно должно показывать дату и ФИО врача и пациента каждого приёма.",
    "schema": "CREATE TABLE Doctors(doctor_id INTEGER PRIMARY KEY,full_name TEXT NOT NULL);\nCREATE TABLE Patients(patient_id INTEGER PRIMARY KEY,full_name TEXT NOT NULL);\nCREATE TABLE Visits(visit_id INTEGER PRIMARY KEY,doctor_id INTEGER NOT NULL REFERENCES Doctors,patient_id INTEGER NOT NULL REFERENCES Patients,seen_on TEXT NOT NULL);",
    "data": "INSERT INTO Doctors VALUES (1,'Доктор А');\nINSERT INTO Patients VALUES (1,'Пациент А');\nINSERT INTO Visits VALUES (1,1,1,'2026-10-01'),(2,1,1,'2026-10-02');",
    "reference": "CREATE VIEW VisitReport AS SELECT v.visit_id,v.seen_on,d.full_name AS doctor,p.full_name AS patient FROM Visits v JOIN Doctors d USING(doctor_id) JOIN Patients p USING(patient_id);",
    "hints": {
      "clue": "Сохраните определение SELECT с двумя соединениями.",
      "skeleton": "CREATE VIEW VisitReport AS SELECT … FROM Visits v JOIN Doctors d ON … JOIN Patients p ON …;",
      "explanation": "Каждый приём связывается с врачом и пациентом по FK. Сортировку при чтении можно задать во внешнем SELECT."
    },
    "check": {
      "type": "state",
      "objects": [
        {
          "type": "view",
          "name": "VisitReport"
        }
      ],
      "scenario": "INSERT INTO Doctors VALUES (2,'Доктор Б');\nINSERT INTO Patients VALUES (2,'Пациент Б');\nINSERT INTO Visits VALUES (3,2,1,'2026-10-03'),(4,1,2,'2026-10-04');",
      "observations": [
        "SELECT * FROM VisitReport ORDER BY seen_on DESC,visit_id DESC;"
      ]
    },
    "source": {
      "label": "Ситуация № 25",
      "href": "topic-09.html#situation-25"
    },
    "mode": "solve"
  },
  {
    "id": "35",
    "title": "Оформление заказа одной транзакцией",
    "topic": "Транзакции",
    "difficulty": "Средняя",
    "prompt": "В одной транзакции добавьте заказ 101 со статусом planned и поменяйте статус на completed. Затем зафиксируйте изменения, чтобы заказ остался в таблице.",
    "schema": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY,status TEXT NOT NULL CHECK(status IN ('planned','completed')));",
    "data": "",
    "reference": "BEGIN;\nINSERT INTO Orders VALUES (101,'planned');\nUPDATE Orders SET status='completed' WHERE order_id=101 AND status='planned';\nCOMMIT;",
    "hints": {
      "clue": "Добавление и изменение заказа должны произойти после BEGIN.",
      "skeleton": "BEGIN;\nINSERT INTO Orders …;\nUPDATE Orders SET … WHERE …;\n…;",
      "explanation": "COMMIT фиксирует обе операции. Проверьте состояние таблицы после завершения транзакции."
    },
    "check": {
      "type": "state",
      "steps": [
        "BEGIN",
        "INSERT",
        "UPDATE",
        "COMMIT"
      ],
      "observations": [
        "SELECT * FROM Orders ORDER BY order_id;"
      ]
    },
    "source": {
      "label": "Ситуация № 27",
      "href": "topic-09.html#situation-27"
    },
    "mode": "solve"
  },
  {
    "id": "36",
    "title": "Ошибка при оформлении заказа",
    "topic": "Транзакции",
    "difficulty": "Средняя",
    "prompt": "В одной транзакции добавьте заказ 101 со статусом planned и поменяйте статус на completed. Затем отмените изменения: заказа 101 в таблице быть не должно.",
    "schema": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY,status TEXT NOT NULL CHECK(status IN ('planned','completed')));",
    "data": "",
    "reference": "BEGIN;\nINSERT INTO Orders VALUES (101,'planned');\nUPDATE Orders SET status='completed' WHERE order_id=101 AND status='planned';\nROLLBACK;",
    "hints": {
      "clue": "Добавление и изменение заказа должны произойти после BEGIN.",
      "skeleton": "BEGIN;\nINSERT INTO Orders …;\nUPDATE Orders SET … WHERE …;\n…;",
      "explanation": "ROLLBACK отменяет обе операции. Проверьте состояние таблицы после завершения транзакции."
    },
    "check": {
      "type": "state",
      "steps": [
        "BEGIN",
        "INSERT",
        "UPDATE",
        "ROLLBACK"
      ],
      "observations": [
        "SELECT * FROM Orders ORDER BY order_id;"
      ],
      "checkpoint": {
        "query": "SELECT * FROM Orders ORDER BY order_id;",
        "expected": [
          [
            101,
            "completed"
          ]
        ]
      }
    },
    "source": {
      "label": "Ситуация № 27",
      "href": "topic-09.html#situation-27"
    },
    "mode": "solve"
  },
  {
    "id": "37",
    "title": "Исправление опечатки в статусе",
    "topic": "UPDATE",
    "difficulty": "Начальная",
    "prompt": "Исправьте статус заказа 101 в LegacyOrders с complete на completed. Остальные строки оставьте как есть.",
    "schema": "CREATE TABLE LegacyOrders(order_id INTEGER PRIMARY KEY,status TEXT);",
    "data": "INSERT INTO LegacyOrders VALUES (101,'complete'),(102,'planned');",
    "reference": "UPDATE LegacyOrders SET status='completed' WHERE order_id=101 AND status='complete';",
    "hints": {
      "clue": "Укажите и идентификатор, и прежний статус в условии.",
      "skeleton": "UPDATE LegacyOrders SET status = … WHERE order_id = … AND status = …;",
      "explanation": "Фильтр ограничивает обновление конкретной ошибочной строкой."
    },
    "check": {
      "type": "state",
      "observations": [
        "SELECT * FROM LegacyOrders ORDER BY order_id;"
      ]
    },
    "source": {
      "label": "Ситуация № 28",
      "href": "topic-09.html#situation-28"
    },
    "mode": "solve"
  },
  {
    "id": "38",
    "title": "Календарный октябрь",
    "topic": "WHERE и NULL",
    "difficulty": "Начальная",
    "prompt": "Верните order_id и ordered_on для заказов за октябрь 2026 года. Даты записаны как YYYY-MM-DD.",
    "schema": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY,ordered_on TEXT NOT NULL);",
    "data": "INSERT INTO Orders VALUES (1,'2026-09-30'),(2,'2026-10-01'),(3,'2026-10-31'),(4,'2026-11-01');",
    "reference": "SELECT order_id,ordered_on FROM Orders WHERE ordered_on>='2026-10-01' AND ordered_on<'2026-11-01' ORDER BY ordered_on,order_id;",
    "hints": {
      "clue": "Сравните с первым числом октября и с первым числом следующего месяца.",
      "skeleton": "SELECT order_id, ordered_on FROM Orders WHERE ordered_on >= … AND ordered_on < …;",
      "explanation": "Интервал включает 1 октября и исключает 1 ноября."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 29",
      "href": "topic-09.html#situation-29"
    },
    "mode": "solve"
  },
  {
    "id": "39",
    "title": "Телефон со значащим нулём",
    "topic": "INSERT",
    "difficulty": "Начальная",
    "prompt": "Добавьте контакт 3 с телефоном '0012345678'. Сохраните его как текст без потери ведущих нулей и не меняйте другие строки.",
    "schema": "CREATE TABLE Contacts(contact_id INTEGER PRIMARY KEY, phone TEXT NOT NULL);",
    "data": "INSERT INTO Contacts VALUES (1,'+79990000001'),(2,'0123456789');",
    "reference": "INSERT INTO Contacts(contact_id,phone) VALUES (3,'0012345678');",
    "hints": {
      "clue": "Телефон — обозначение, с ним не выполняют арифметику.",
      "skeleton": "INSERT INTO Contacts(contact_id,phone) VALUES (…, …);",
      "explanation": "Одинарные кавычки задают текстовый литерал, поэтому ведущие нули сохраняются."
    },
    "check": {
      "type": "state",
      "observations": [
        "SELECT contact_id,phone,typeof(phone) FROM Contacts ORDER BY contact_id;"
      ]
    },
    "source": {
      "label": "Ситуация № 30",
      "href": "topic-09.html#situation-30"
    },
    "mode": "solve"
  },
  {
    "id": "40",
    "title": "Журнал изменения статуса",
    "topic": "Триггеры",
    "difficulty": "Сложная",
    "prompt": "Создайте триггер SQLite на Orders. После реального изменения status добавляйте в StatusLog номер заказа, прежний и новый статус. Повторное присваивание того же статуса не должно добавлять запись.",
    "schema": "CREATE TABLE Orders(id INTEGER PRIMARY KEY,status TEXT NOT NULL);\nCREATE TABLE StatusLog(order_id INTEGER NOT NULL REFERENCES Orders(id),old_status TEXT,new_status TEXT);",
    "data": "INSERT INTO Orders VALUES (1,'planned');",
    "reference": "CREATE TRIGGER orders_status_log AFTER UPDATE OF status ON Orders\nWHEN OLD.status IS NOT NEW.status\nBEGIN\n  INSERT INTO StatusLog VALUES (NEW.id,OLD.status,NEW.status);\nEND;",
    "hints": {
      "clue": "При UPDATE доступны OLD и NEW; сравните прежний статус с новым.",
      "skeleton": "CREATE TRIGGER … AFTER UPDATE OF status ON Orders\nWHEN …\nBEGIN\n  INSERT INTO StatusLog VALUES (…, …, …);\nEND;",
      "explanation": "WHEN ограничивает выполнение тела триггера. INSERT использует идентификатор и значения OLD и NEW. При откате запись журнала тоже откатывается."
    },
    "check": {
      "type": "trigger",
      "on": "Orders",
      "scenario": "INSERT INTO Orders VALUES (2,'planned');\nUPDATE Orders SET status='completed' WHERE id=1;\nUPDATE Orders SET status='completed' WHERE id=1;\nBEGIN;\nUPDATE Orders SET status='canceled' WHERE id=2;\nROLLBACK;\nUPDATE Orders SET status='completed' WHERE id=2;",
      "observations": [
        "SELECT order_id,old_status,new_status FROM StatusLog ORDER BY rowid;"
      ],
      "expected": [
        [
          [
            1,
            "planned",
            "completed"
          ],
          [
            2,
            "planned",
            "completed"
          ]
        ]
      ]
    },
    "source": {
      "label": "Тема 08 · триггеры SQLite",
      "href": "topic-08.html"
    },
    "mode": "solve"
  },
  {
    "id": "41",
    "title": "Журнал удаления заказа",
    "topic": "Триггеры",
    "difficulty": "Сложная",
    "prompt": "Создайте триггер AFTER DELETE на Orders. Для каждой удалённой строки запишите в DeleteLog её id и прежний status. Изменения статуса журналировать не нужно.",
    "schema": "CREATE TABLE Orders(id INTEGER PRIMARY KEY,status TEXT NOT NULL);\nCREATE TABLE DeleteLog(order_id INTEGER, old_status TEXT);",
    "data": "INSERT INTO Orders VALUES(1,'planned'),(2,'completed'),(3,'canceled');",
    "reference": "CREATE TRIGGER orders_delete_log AFTER DELETE ON Orders\nBEGIN\n  INSERT INTO DeleteLog VALUES (OLD.id, OLD.status);\nEND;",
    "hints": {
      "clue": "Для DELETE доступна удалённая строка OLD.",
      "skeleton": "CREATE TRIGGER … AFTER DELETE ON Orders\nBEGIN\n  INSERT INTO DeleteLog VALUES (…, …);\nEND;",
      "explanation": "Триггер запускается для каждой удалённой строки. В журнале остаются данные заказа до удаления."
    },
    "check": {
      "type": "trigger",
      "on": "Orders",
      "scenario": "UPDATE Orders SET status='closed' WHERE id=1;\nDELETE FROM Orders WHERE id IN (1,2);\nBEGIN;\nDELETE FROM Orders WHERE id=3;\nROLLBACK;",
      "observations": [
        "SELECT order_id,old_status FROM DeleteLog ORDER BY order_id;",
        "SELECT id,status FROM Orders ORDER BY id;"
      ],
      "expected": [
        [
          [
            1,
            "closed"
          ],
          [
            2,
            "completed"
          ]
        ],
        [
          [
            3,
            "canceled"
          ]
        ]
      ],
      "timing": "AFTER DELETE"
    },
    "source": {
      "label": "Тема 08 · триггеры SQLite",
      "href": "topic-08.html"
    },
    "mode": "solve"
  },
  {
    "id": "42",
    "title": "Названия книг",
    "topic": "SELECT",
    "difficulty": "Начальная",
    "prompt": "Прочитайте Books. Верните только book_id и title для каждой книги.",
    "schema": "CREATE TABLE Books(book_id INTEGER PRIMARY KEY,title TEXT NOT NULL,price INTEGER NOT NULL);",
    "data": "INSERT INTO Books VALUES (1,'SQL',900),(2,'ER',900),(3,'HTML',500);",
    "reference": "SELECT book_id, title FROM Books;",
    "hints": {
      "clue": "Нужны два конкретных столбца, остальные поля не выводятся.",
      "skeleton": "SELECT …, … FROM Books;",
      "explanation": "Список столбцов SELECT задаёт состав результата. Сортировка не требуется."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 22",
      "href": "topic-09.html#situation-22"
    },
    "mode": "solve"
  },
  {
    "id": "43",
    "title": "Число покупателей и заданных телефонов",
    "topic": "Агрегаты",
    "difficulty": "Начальная",
    "prompt": "Верните в одной строке число покупателей и число значений phone, отличных от NULL. Пустая строка считается заданным значением.",
    "schema": "CREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, phone TEXT);",
    "data": "INSERT INTO Buyers VALUES (1,'+79990000001'),(2,NULL),(3,'');",
    "reference": "SELECT COUNT(*), COUNT(phone) FROM Buyers;",
    "hints": {
      "clue": "Две формы COUNT обрабатывают NULL по-разному.",
      "skeleton": "SELECT COUNT(…), COUNT(…) FROM Buyers;",
      "explanation": "COUNT(*) учитывает строки, а COUNT(phone) считает значения поля, отличные от NULL. Пустая строка учитывается."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Лекция 7–8, слайды 43–44 · тема 07",
      "href": "topic-07.html"
    },
    "mode": "solve"
  },
  {
    "id": "44",
    "title": "Сравнение с NULL",
    "topic": "WHERE и NULL",
    "difficulty": "Начальная",
    "prompt": "Исправьте запрос. Верните buyer_id покупателей с отсутствующим телефоном. Пустая строка не подходит.",
    "schema": "CREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, phone TEXT);",
    "data": "INSERT INTO Buyers VALUES (1,'+79990000001'),(2,NULL),(3,'');",
    "reference": "SELECT buyer_id FROM Buyers WHERE phone IS NULL;",
    "hints": {
      "clue": "Сравнение с отсутствующим значением не даёт истинного условия.",
      "skeleton": "SELECT buyer_id FROM Buyers WHERE phone …;",
      "explanation": "Проверка IS NULL находит отсутствующее значение. Пустая строка — другое значение."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 21",
      "href": "topic-09.html#situation-21"
    },
    "mode": "debug",
    "starter": "SELECT buyer_id FROM Buyers WHERE phone = NULL;"
  },
  {
    "id": "45",
    "title": "Агрегат в WHERE",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "prompt": "Исправьте отчёт. Верните buyer_id и суммарную стоимость продаж тех покупателей, у которых сумма строго больше 1000.",
    "schema": "CREATE TABLE Sales(sale_id INTEGER PRIMARY KEY,buyer_id INTEGER NOT NULL,amount INTEGER NOT NULL);",
    "data": "INSERT INTO Sales VALUES (101,1,600),(102,1,600),(103,2,1000);",
    "reference": "SELECT buyer_id,SUM(amount) AS total FROM Sales GROUP BY buyer_id HAVING SUM(amount)>1000 ORDER BY buyer_id;",
    "hints": {
      "clue": "Условие относится к готовой группе, а не к строке.",
      "skeleton": "SELECT buyer_id, SUM(amount) FROM Sales GROUP BY … … SUM(amount) > 1000;",
      "explanation": "GROUP BY создаёт группы покупателей. HAVING отбирает группы после вычисления суммы."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 20",
      "href": "topic-09.html#situation-20"
    },
    "mode": "debug",
    "starter": "SELECT buyer_id, SUM(amount) FROM Sales\nWHERE SUM(amount) > 1000\nGROUP BY buyer_id;",
    "note": "Слайд 70 лекции 4–6 связывает HAVING с разбиением на группы. На слайде 71 уточнено: группы образует GROUP BY, а HAVING проверяет готовые группы."
  },
  {
    "id": "46",
    "title": "Лишнее поле в группировке",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "prompt": "Исправьте отчёт. Выведите ровно два столбца: customer_id и общее количество заказов покупателя. Покупатель без заказов должен получить ноль.",
    "schema": "CREATE TABLE Customers(customer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES Customers);",
    "data": "INSERT INTO Customers VALUES (1,'Иванов'),(2,'Петров'),(3,'Сидорова');\nINSERT INTO Orders VALUES (101,1),(102,1),(103,2);",
    "reference": "SELECT c.customer_id, COUNT(o.order_id) AS orders FROM Customers c LEFT JOIN Orders o USING(customer_id) GROUP BY c.customer_id ORDER BY c.customer_id;",
    "hints": {
      "clue": "Идентификатор одного заказа не описывает группу покупателя. SQLite может выбрать произвольный заказ.",
      "skeleton": "SELECT c.customer_id, COUNT(…) FROM Customers c LEFT JOIN Orders o ON … GROUP BY …;",
      "explanation": "На покупателя должна приходиться одна строка. Идентификатор отдельного заказа убирают из выходных полей."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 9 · лекция 7–8, слайд 49",
      "href": "topic-09.html#situation-09"
    },
    "mode": "debug",
    "starter": "SELECT c.customer_id, o.order_id, COUNT(o.order_id) AS orders\nFROM Customers c LEFT JOIN Orders o USING(customer_id) GROUP BY c.customer_id;"
  },
  {
    "id": "47",
    "title": "Потерянное условие соединения",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "prompt": "Исправьте запрос. У каждой позиции продажи 101 покажите её sale_id, название именно связанной книги и quantity.",
    "schema": "CREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Sales(sale_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL REFERENCES Buyers);\nCREATE TABLE Books(book_id INTEGER PRIMARY KEY, title TEXT NOT NULL);\nCREATE TABLE SaleItems(sale_id INTEGER NOT NULL REFERENCES Sales, book_id INTEGER NOT NULL REFERENCES Books, quantity INTEGER NOT NULL CHECK(quantity>0), PRIMARY KEY(sale_id,book_id));",
    "data": "INSERT INTO Buyers VALUES (1,'Иванов'),(2,'Иванов');\nINSERT INTO Sales VALUES (101,1),(102,2);\nINSERT INTO Books VALUES (10,'SQL'),(11,'ER');\nINSERT INTO SaleItems VALUES (101,10,2),(101,11,1),(102,10,1);",
    "reference": "SELECT sale_id,title,quantity FROM SaleItems JOIN Books USING(book_id) WHERE sale_id=101 ORDER BY book_id;",
    "hints": {
      "clue": "Без условия соединения каждая позиция сочетается со всеми книгами.",
      "skeleton": "SELECT s.sale_id,b.title,s.quantity FROM SaleItems s JOIN Books b ON … WHERE …;",
      "explanation": "Сравнение идентификаторов книг оставляет одну соответствующую книгу каждой позиции."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Ситуация № 1",
      "href": "topic-09.html#situation-01"
    },
    "mode": "debug",
    "starter": "SELECT s.sale_id,b.title,s.quantity\nFROM SaleItems s JOIN Books b\nWHERE s.sale_id=101;"
  },
  {
    "id": "48",
    "title": "DISTINCT вместо суммы",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "prompt": "Исправьте запрос. Верните buyer_id и сумму amount по всем продажам каждого покупателя. Одинаковые покупки учитываются отдельно.",
    "schema": "CREATE TABLE Sales(sale_id INTEGER PRIMARY KEY,buyer_id INTEGER NOT NULL,amount INTEGER NOT NULL);",
    "data": "INSERT INTO Sales VALUES (101,1,600),(102,1,600),(103,2,1000);",
    "reference": "SELECT buyer_id, SUM(amount) FROM Sales GROUP BY buyer_id;",
    "hints": {
      "clue": "Уникальные строки не заменяют итог по группе.",
      "skeleton": "SELECT buyer_id, SUM(…) FROM Sales GROUP BY …;",
      "explanation": "GROUP BY собирает продажи покупателя, а SUM суммирует все суммы внутри его группы, включая равные."
    },
    "check": {
      "type": "select"
    },
    "source": {
      "label": "Тема 07 · группировка",
      "href": "topic-07.html"
    },
    "mode": "debug",
    "starter": "SELECT DISTINCT buyer_id, amount FROM Sales;"
  },
  {
    "id": "49",
    "title": "UPDATE без WHERE",
    "topic": "UPDATE",
    "difficulty": "Начальная",
    "prompt": "Исправьте команду. Только заказ 101 должен получить статус closed.",
    "schema": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY,status TEXT NOT NULL);",
    "data": "INSERT INTO Orders VALUES (101,'new'),(102,'new'),(103,'new');",
    "reference": "UPDATE Orders SET status='closed' WHERE order_id=101;",
    "hints": {
      "clue": "Без WHERE UPDATE меняет все строки.",
      "skeleton": "UPDATE Orders SET status = 'closed' WHERE …;",
      "explanation": "Условие по первичному ключу ограничивает изменение одной строкой."
    },
    "check": {
      "type": "state",
      "observations": [
        "SELECT * FROM Orders ORDER BY order_id;"
      ]
    },
    "source": {
      "label": "Ситуация № 24",
      "href": "topic-09.html#situation-24"
    },
    "mode": "debug",
    "starter": "UPDATE Orders SET status = 'closed';"
  },
  {
    "id": "50",
    "title": "DELETE без WHERE",
    "topic": "DELETE",
    "difficulty": "Начальная",
    "prompt": "Исправьте команду. Удалите только заказ 102. Остальные записи должны остаться.",
    "schema": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY,status TEXT NOT NULL);",
    "data": "INSERT INTO Orders VALUES (101,'new'),(102,'new'),(103,'new');",
    "reference": "DELETE FROM Orders WHERE order_id=102;",
    "hints": {
      "clue": "Сначала проверьте, какое условие выделяет только нужный заказ.",
      "skeleton": "DELETE FROM Orders WHERE …;",
      "explanation": "WHERE ограничивает удаление заказом 102. Без фильтра были бы удалены все заказы."
    },
    "check": {
      "type": "state",
      "observations": [
        "SELECT * FROM Orders ORDER BY order_id;"
      ]
    },
    "source": {
      "label": "Тема 06 · обновление и удаление",
      "href": "topic-06.html"
    },
    "mode": "debug",
    "starter": "DELETE FROM Orders;"
  }
];
if (typeof module === 'object' && module.exports) module.exports = PRACTICE_TASKS;
