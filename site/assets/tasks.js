const PRACTICE_TASKS = [
  {
    "id": "001",
    "title": "Платные приёмы · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "01. Платные приёмы",
    "prompt": "Создайте 4 таблицы базы «Платные приёмы» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) departments (id, name UNIQUE);\n2) doctors (id, name, staff_number (уникальный), specialty (TEXT NOT NULL), department_id (FK на departments с ON DELETE RESTRICT));\n3) patients (id, full_name, card_number UNIQUE, phone NULLABLE);\n4) visits (id, doctor_id (FK), patient_id (FK), recorded_on (TEXT), duration_minutes (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'performed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE departments (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE doctors (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    specialty TEXT NOT NULL,\n    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT\n);\nCREATE TABLE patients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE visits (\n    id INTEGER PRIMARY KEY,\n    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,\n    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (departments, patients) к doctors и таблице событий visits. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE doctors (... REFERENCES departments(id) ON DELETE RESTRICT);\nCREATE TABLE patients (...);\nCREATE TABLE visits (... CHECK(status IN ('planned', 'performed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "departments",
        "doctors",
        "patients",
        "visits"
      ],
      "probes": [
        {
          "sql": "INSERT INTO departments VALUES (1, 'Тест');\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES (1, 'Объект А', 'O01', 'Терапевт', 1);\nINSERT INTO patients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO visits (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM visits WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO departments VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO departments VALUES (1, 'Тест');\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES (1, 'Объект А', 'O01', 'Терапевт', 1);\nINSERT INTO patients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO visits (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO departments VALUES (1, 'Тест');\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES (1, 'Объект А', 'O01', 'Терапевт', 1);\nINSERT INTO patients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO visits (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO departments VALUES (1, 'Тест');\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES (1, 'Объект А', 'O01', 'Терапевт', 1);\nINSERT INTO patients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO visits (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 1: «Платные приёмы»",
      "href": "topic-09.html#practical-01"
    }
  },
  {
    "id": "002",
    "title": "Платные приёмы · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "01. Платные приёмы",
    "prompt": "Выведите список приёмов из visits с названием/номером из doctors и ФИО из patients. Столбцы строго в порядке: id, object_name, full_name, recorded_on, duration_minutes, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE departments (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE doctors (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    specialty TEXT NOT NULL,\n    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT\n);\nCREATE TABLE patients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE visits (\n    id INTEGER PRIMARY KEY,\n    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,\n    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO departments VALUES\n    (1, 'Терапия'),\n    (2, 'Хирургия'),\n    (3, 'Кардиология');\n\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES\n    (1, 'Соколов А.В.', 'O01', 'Терапевт', 1),\n    (2, 'Морозова Е.И.', 'O02', 'Терапевт', 1),\n    (3, 'Волков Д.С.', 'O03', 'Терапевт', 2),\n    (4, 'Лебедева О.П.', 'O04', 'Терапевт', 2),\n    (5, 'Козлов И.Н.', 'O05', 'Терапевт', 3);\n\nINSERT INTO patients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO visits\n    (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.duration_minutes, f.total_kopecks, f.status\nFROM visits AS f\nJOIN doctors AS o ON o.id = f.doctor_id\nJOIN patients AS u ON u.id = f.patient_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица visits ссылается сразу на doctors (через doctor_id) и patients (через patient_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.duration_minutes, f.total_kopecks, f.status\nFROM visits AS f\nJOIN doctors AS o ON ...\nJOIN patients AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 1: «Платные приёмы»",
      "href": "topic-09.html#practical-01"
    }
  },
  {
    "id": "003",
    "title": "Платные приёмы · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "01. Платные приёмы",
    "prompt": "Найдите записи из visits выбранной группы (department_id = 1 в таблице doctors) за октябрь 2026 года со статусом 'performed' и total_kopecks > 0. Верните все столбцы таблицы visits (f.*).",
    "schema": "CREATE TABLE departments (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE doctors (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    specialty TEXT NOT NULL,\n    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT\n);\nCREATE TABLE patients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE visits (\n    id INTEGER PRIMARY KEY,\n    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,\n    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO departments VALUES\n    (1, 'Терапия'),\n    (2, 'Хирургия'),\n    (3, 'Кардиология');\n\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES\n    (1, 'Соколов А.В.', 'O01', 'Терапевт', 1),\n    (2, 'Морозова Е.И.', 'O02', 'Терапевт', 1),\n    (3, 'Волков Д.С.', 'O03', 'Терапевт', 2),\n    (4, 'Лебедева О.П.', 'O04', 'Терапевт', 2),\n    (5, 'Козлов И.Н.', 'O05', 'Терапевт', 3);\n\nINSERT INTO patients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO visits\n    (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM visits AS f\nJOIN doctors AS o ON o.id = f.doctor_id\nWHERE o.department_id = 1 AND f.status = 'performed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините visits с doctors, чтобы проверить department_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM visits AS f\nJOIN doctors AS o ON o.id = f.doctor_id\nWHERE o.department_id = 1 AND f.status = 'performed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 1: «Платные приёмы»",
      "href": "topic-09.html#practical-01"
    }
  },
  {
    "id": "004",
    "title": "Платные приёмы · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "01. Платные приёмы",
    "prompt": "Для участников из patients, имеющих не менее двух записей со статусом 'performed' в visits, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE departments (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE doctors (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    specialty TEXT NOT NULL,\n    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT\n);\nCREATE TABLE patients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE visits (\n    id INTEGER PRIMARY KEY,\n    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,\n    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO departments VALUES\n    (1, 'Терапия'),\n    (2, 'Хирургия'),\n    (3, 'Кардиология');\n\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES\n    (1, 'Соколов А.В.', 'O01', 'Терапевт', 1),\n    (2, 'Морозова Е.И.', 'O02', 'Терапевт', 1),\n    (3, 'Волков Д.С.', 'O03', 'Терапевт', 2),\n    (4, 'Лебедева О.П.', 'O04', 'Терапевт', 2),\n    (5, 'Козлов И.Н.', 'O05', 'Терапевт', 3);\n\nINSERT INTO patients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO visits\n    (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM patients AS u\nJOIN visits AS f ON f.patient_id = u.id\nWHERE f.status = 'performed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'performed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM patients AS u\nJOIN visits AS f ON f.patient_id = u.id\nWHERE f.status = 'performed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 1: «Платные приёмы»",
      "href": "topic-09.html#practical-01"
    }
  },
  {
    "id": "005",
    "title": "Платные приёмы · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "01. Платные приёмы",
    "prompt": "Найдите участников из таблицы patients, у которых нет ни одной записи в visits (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE departments (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE doctors (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    specialty TEXT NOT NULL,\n    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT\n);\nCREATE TABLE patients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE visits (\n    id INTEGER PRIMARY KEY,\n    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,\n    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO departments VALUES\n    (1, 'Терапия'),\n    (2, 'Хирургия'),\n    (3, 'Кардиология');\n\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES\n    (1, 'Соколов А.В.', 'O01', 'Терапевт', 1),\n    (2, 'Морозова Е.И.', 'O02', 'Терапевт', 1),\n    (3, 'Волков Д.С.', 'O03', 'Терапевт', 2),\n    (4, 'Лебедева О.П.', 'O04', 'Терапевт', 2),\n    (5, 'Козлов И.Н.', 'O05', 'Терапевт', 3);\n\nINSERT INTO patients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO visits\n    (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM patients AS u\nWHERE NOT EXISTS (SELECT 1 FROM visits AS f WHERE f.patient_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в visits через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM patients AS u\nWHERE NOT EXISTS (SELECT 1 FROM visits AS f WHERE f.patient_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 1: «Платные приёмы»",
      "href": "topic-09.html#practical-01"
    }
  },
  {
    "id": "006",
    "title": "Платные приёмы · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "01. Платные приёмы",
    "prompt": "Найдите записи в visits со статусом 'performed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'performed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE departments (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE doctors (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    specialty TEXT NOT NULL,\n    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT\n);\nCREATE TABLE patients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE visits (\n    id INTEGER PRIMARY KEY,\n    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,\n    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO departments VALUES\n    (1, 'Терапия'),\n    (2, 'Хирургия'),\n    (3, 'Кардиология');\n\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES\n    (1, 'Соколов А.В.', 'O01', 'Терапевт', 1),\n    (2, 'Морозова Е.И.', 'O02', 'Терапевт', 1),\n    (3, 'Волков Д.С.', 'O03', 'Терапевт', 2),\n    (4, 'Лебедева О.П.', 'O04', 'Терапевт', 2),\n    (5, 'Козлов И.Н.', 'O05', 'Терапевт', 3);\n\nINSERT INTO patients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO visits\n    (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM visits AS f\nWHERE f.status = 'performed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM visits WHERE status = 'performed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'performed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM visits\nWHERE status = 'performed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM visits WHERE status = 'performed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'performed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 1: «Платные приёмы»",
      "href": "topic-09.html#practical-01"
    }
  },
  {
    "id": "007",
    "title": "Платные приёмы · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "01. Платные приёмы",
    "prompt": "Выполните одной транзакцией: добавьте в visits запись с id = 7 (doctor_id = 4, patient_id = 3, recorded_on = '2026-10-22', duration_minutes = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'performed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE departments (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE doctors (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    specialty TEXT NOT NULL,\n    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT\n);\nCREATE TABLE patients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE visits (\n    id INTEGER PRIMARY KEY,\n    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,\n    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO departments VALUES\n    (1, 'Терапия'),\n    (2, 'Хирургия'),\n    (3, 'Кардиология');\n\nINSERT INTO doctors (id, name, staff_number, specialty, department_id) VALUES\n    (1, 'Соколов А.В.', 'O01', 'Терапевт', 1),\n    (2, 'Морозова Е.И.', 'O02', 'Терапевт', 1),\n    (3, 'Волков Д.С.', 'O03', 'Терапевт', 2),\n    (4, 'Лебедева О.П.', 'O04', 'Терапевт', 2),\n    (5, 'Козлов И.Н.', 'O05', 'Терапевт', 3);\n\nINSERT INTO patients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO visits\n    (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO visits (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE visits SET status = 'performed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO visits (id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks) VALUES (...);\nUPDATE visits SET status = 'performed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, doctor_id, patient_id, recorded_on, duration_minutes, total_kopecks, status FROM visits ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 1: «Платные приёмы»",
      "href": "topic-09.html#practical-01"
    }
  },
  {
    "id": "008",
    "title": "Запись на курсы · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "02. Запись на курсы",
    "prompt": "Создайте 4 таблицы базы «Запись на курсы» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) tracks (id, name UNIQUE);\n2) courses (id, name, course_code (уникальный), base_price_kopecks (целое >= 0), track_id (FK на tracks с ON DELETE RESTRICT));\n3) students (id, full_name, student_card UNIQUE, phone NULLABLE);\n4) enrollments (id, course_id (FK), student_id (FK), recorded_on (TEXT), study_hours (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'finished', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE tracks (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE courses (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    course_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT\n);\nCREATE TABLE students (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    student_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE enrollments (\n    id INTEGER PRIMARY KEY,\n    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,\n    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    study_hours INTEGER NOT NULL CHECK(typeof(study_hours) = 'integer' AND study_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (tracks, students) к courses и таблице событий enrollments. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE tracks (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE courses (... REFERENCES tracks(id) ON DELETE RESTRICT);\nCREATE TABLE students (...);\nCREATE TABLE enrollments (... CHECK(status IN ('planned', 'finished', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "tracks",
        "courses",
        "students",
        "enrollments"
      ],
      "probes": [
        {
          "sql": "INSERT INTO tracks VALUES (1, 'Тест');\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO students VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO enrollments (id, course_id, student_id, recorded_on, study_hours, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM enrollments WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO tracks VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO tracks VALUES (1, 'Тест');\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO students VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO enrollments (id, course_id, student_id, recorded_on, study_hours, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO tracks VALUES (1, 'Тест');\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO students VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO enrollments (id, course_id, student_id, recorded_on, study_hours, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO tracks VALUES (1, 'Тест');\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO students VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO enrollments (id, course_id, student_id, recorded_on, study_hours, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 2: «Запись на курсы»",
      "href": "topic-09.html#practical-02"
    }
  },
  {
    "id": "009",
    "title": "Запись на курсы · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "02. Запись на курсы",
    "prompt": "Выведите список записей из enrollments с названием/номером из courses и ФИО из students. Столбцы строго в порядке: id, object_name, full_name, recorded_on, study_hours, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE tracks (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE courses (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    course_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT\n);\nCREATE TABLE students (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    student_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE enrollments (\n    id INTEGER PRIMARY KEY,\n    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,\n    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    study_hours INTEGER NOT NULL CHECK(typeof(study_hours) = 'integer' AND study_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO tracks VALUES\n    (1, 'Программирование'),\n    (2, 'Дизайн'),\n    (3, 'Аналитика');\n\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES\n    (1, 'Основы SQL', 'O01', 50000, 1),\n    (2, 'Python с нуля', 'O02', 50000, 1),\n    (3, 'Веб-дизайн', 'O03', 100000, 2),\n    (4, 'Сетки и цвет', 'O04', 100000, 2),\n    (5, 'Анализ данных', 'O05', 150000, 3);\n\nINSERT INTO students VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO enrollments\n    (id, course_id, student_id, recorded_on, study_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.study_hours, f.total_kopecks, f.status\nFROM enrollments AS f\nJOIN courses AS o ON o.id = f.course_id\nJOIN students AS u ON u.id = f.student_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица enrollments ссылается сразу на courses (через course_id) и students (через student_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.study_hours, f.total_kopecks, f.status\nFROM enrollments AS f\nJOIN courses AS o ON ...\nJOIN students AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 2: «Запись на курсы»",
      "href": "topic-09.html#practical-02"
    }
  },
  {
    "id": "010",
    "title": "Запись на курсы · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "02. Запись на курсы",
    "prompt": "Найдите записи из enrollments выбранной группы (track_id = 1 в таблице courses) за октябрь 2026 года со статусом 'finished' и total_kopecks > 0. Верните все столбцы таблицы enrollments (f.*).",
    "schema": "CREATE TABLE tracks (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE courses (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    course_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT\n);\nCREATE TABLE students (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    student_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE enrollments (\n    id INTEGER PRIMARY KEY,\n    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,\n    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    study_hours INTEGER NOT NULL CHECK(typeof(study_hours) = 'integer' AND study_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO tracks VALUES\n    (1, 'Программирование'),\n    (2, 'Дизайн'),\n    (3, 'Аналитика');\n\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES\n    (1, 'Основы SQL', 'O01', 50000, 1),\n    (2, 'Python с нуля', 'O02', 50000, 1),\n    (3, 'Веб-дизайн', 'O03', 100000, 2),\n    (4, 'Сетки и цвет', 'O04', 100000, 2),\n    (5, 'Анализ данных', 'O05', 150000, 3);\n\nINSERT INTO students VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO enrollments\n    (id, course_id, student_id, recorded_on, study_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM enrollments AS f\nJOIN courses AS o ON o.id = f.course_id\nWHERE o.track_id = 1 AND f.status = 'finished' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините enrollments с courses, чтобы проверить track_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM enrollments AS f\nJOIN courses AS o ON o.id = f.course_id\nWHERE o.track_id = 1 AND f.status = 'finished' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 2: «Запись на курсы»",
      "href": "topic-09.html#practical-02"
    }
  },
  {
    "id": "011",
    "title": "Запись на курсы · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "02. Запись на курсы",
    "prompt": "Для участников из students, имеющих не менее двух записей со статусом 'finished' в enrollments, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE tracks (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE courses (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    course_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT\n);\nCREATE TABLE students (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    student_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE enrollments (\n    id INTEGER PRIMARY KEY,\n    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,\n    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    study_hours INTEGER NOT NULL CHECK(typeof(study_hours) = 'integer' AND study_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO tracks VALUES\n    (1, 'Программирование'),\n    (2, 'Дизайн'),\n    (3, 'Аналитика');\n\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES\n    (1, 'Основы SQL', 'O01', 50000, 1),\n    (2, 'Python с нуля', 'O02', 50000, 1),\n    (3, 'Веб-дизайн', 'O03', 100000, 2),\n    (4, 'Сетки и цвет', 'O04', 100000, 2),\n    (5, 'Анализ данных', 'O05', 150000, 3);\n\nINSERT INTO students VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO enrollments\n    (id, course_id, student_id, recorded_on, study_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM students AS u\nJOIN enrollments AS f ON f.student_id = u.id\nWHERE f.status = 'finished'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'finished' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM students AS u\nJOIN enrollments AS f ON f.student_id = u.id\nWHERE f.status = 'finished'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 2: «Запись на курсы»",
      "href": "topic-09.html#practical-02"
    }
  },
  {
    "id": "012",
    "title": "Запись на курсы · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "02. Запись на курсы",
    "prompt": "Найдите участников из таблицы students, у которых нет ни одной записи в enrollments (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE tracks (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE courses (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    course_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT\n);\nCREATE TABLE students (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    student_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE enrollments (\n    id INTEGER PRIMARY KEY,\n    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,\n    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    study_hours INTEGER NOT NULL CHECK(typeof(study_hours) = 'integer' AND study_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO tracks VALUES\n    (1, 'Программирование'),\n    (2, 'Дизайн'),\n    (3, 'Аналитика');\n\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES\n    (1, 'Основы SQL', 'O01', 50000, 1),\n    (2, 'Python с нуля', 'O02', 50000, 1),\n    (3, 'Веб-дизайн', 'O03', 100000, 2),\n    (4, 'Сетки и цвет', 'O04', 100000, 2),\n    (5, 'Анализ данных', 'O05', 150000, 3);\n\nINSERT INTO students VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO enrollments\n    (id, course_id, student_id, recorded_on, study_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM students AS u\nWHERE NOT EXISTS (SELECT 1 FROM enrollments AS f WHERE f.student_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в enrollments через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM students AS u\nWHERE NOT EXISTS (SELECT 1 FROM enrollments AS f WHERE f.student_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 2: «Запись на курсы»",
      "href": "topic-09.html#practical-02"
    }
  },
  {
    "id": "013",
    "title": "Запись на курсы · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "02. Запись на курсы",
    "prompt": "Найдите записи в enrollments со статусом 'finished', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'finished'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE tracks (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE courses (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    course_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT\n);\nCREATE TABLE students (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    student_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE enrollments (\n    id INTEGER PRIMARY KEY,\n    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,\n    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    study_hours INTEGER NOT NULL CHECK(typeof(study_hours) = 'integer' AND study_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO tracks VALUES\n    (1, 'Программирование'),\n    (2, 'Дизайн'),\n    (3, 'Аналитика');\n\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES\n    (1, 'Основы SQL', 'O01', 50000, 1),\n    (2, 'Python с нуля', 'O02', 50000, 1),\n    (3, 'Веб-дизайн', 'O03', 100000, 2),\n    (4, 'Сетки и цвет', 'O04', 100000, 2),\n    (5, 'Анализ данных', 'O05', 150000, 3);\n\nINSERT INTO students VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO enrollments\n    (id, course_id, student_id, recorded_on, study_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM enrollments AS f\nWHERE f.status = 'finished'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM enrollments WHERE status = 'finished')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'finished'.",
      "skeleton": "SELECT id, total_kopecks\nFROM enrollments\nWHERE status = 'finished'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM enrollments WHERE status = 'finished');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'finished'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 2: «Запись на курсы»",
      "href": "topic-09.html#practical-02"
    }
  },
  {
    "id": "014",
    "title": "Запись на курсы · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "02. Запись на курсы",
    "prompt": "Выполните одной транзакцией: добавьте в enrollments запись с id = 7 (course_id = 4, student_id = 3, recorded_on = '2026-10-22', study_hours = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'finished' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE tracks (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE courses (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    course_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE RESTRICT\n);\nCREATE TABLE students (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    student_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE enrollments (\n    id INTEGER PRIMARY KEY,\n    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,\n    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    study_hours INTEGER NOT NULL CHECK(typeof(study_hours) = 'integer' AND study_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO tracks VALUES\n    (1, 'Программирование'),\n    (2, 'Дизайн'),\n    (3, 'Аналитика');\n\nINSERT INTO courses (id, name, course_code, base_price_kopecks, track_id) VALUES\n    (1, 'Основы SQL', 'O01', 50000, 1),\n    (2, 'Python с нуля', 'O02', 50000, 1),\n    (3, 'Веб-дизайн', 'O03', 100000, 2),\n    (4, 'Сетки и цвет', 'O04', 100000, 2),\n    (5, 'Анализ данных', 'O05', 150000, 3);\n\nINSERT INTO students VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO enrollments\n    (id, course_id, student_id, recorded_on, study_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO enrollments (id, course_id, student_id, recorded_on, study_hours, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE enrollments SET status = 'finished' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO enrollments (id, course_id, student_id, recorded_on, study_hours, total_kopecks) VALUES (...);\nUPDATE enrollments SET status = 'finished' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, course_id, student_id, recorded_on, study_hours, total_kopecks, status FROM enrollments ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 2: «Запись на курсы»",
      "href": "topic-09.html#practical-02"
    }
  },
  {
    "id": "015",
    "title": "Выдача книг · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "03. Выдача книг",
    "prompt": "Создайте 4 таблицы базы «Выдача книг» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) genres (id, name UNIQUE);\n2) book_copies (id, name, inventory_number (уникальный), author (TEXT NOT NULL), genre_id (FK на genres с ON DELETE RESTRICT));\n3) readers (id, full_name, reader_card UNIQUE, phone NULLABLE);\n4) loans (id, copy_id (FK), reader_id (FK), issued_on (TEXT), loan_days (целое > 0), fine_kopecks (целое >= 0), status (DEFAULT 'issued', CHECK в ('issued', 'returned', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE book_copies (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    author TEXT NOT NULL,\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE readers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    reader_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE loans (\n    id INTEGER PRIMARY KEY,\n    copy_id INTEGER NOT NULL REFERENCES book_copies(id) ON DELETE RESTRICT,\n    reader_id INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,\n    issued_on TEXT NOT NULL,\n    loan_days INTEGER NOT NULL CHECK(typeof(loan_days) = 'integer' AND loan_days > 0),\n    fine_kopecks INTEGER NOT NULL CHECK(typeof(fine_kopecks) = 'integer' AND fine_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'issued'\n        CHECK(status IN ('issued', 'returned', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (genres, readers) к book_copies и таблице событий loans. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE genres (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE book_copies (... REFERENCES genres(id) ON DELETE RESTRICT);\nCREATE TABLE readers (...);\nCREATE TABLE loans (... CHECK(status IN ('issued', 'returned', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "genres",
        "book_copies",
        "readers",
        "loans"
      ],
      "probes": [
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест');\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES (1, 'Объект А', 'O01', 'Автор', 1);\nINSERT INTO readers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO loans (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM loans WHERE id = 1;",
          "result": [
            [
              "issued"
            ]
          ]
        },
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест');\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES (1, 'Объект А', 'O01', 'Автор', 1);\nINSERT INTO readers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO loans (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест');\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES (1, 'Объект А', 'O01', 'Автор', 1);\nINSERT INTO readers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO loans (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест');\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES (1, 'Объект А', 'O01', 'Автор', 1);\nINSERT INTO readers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO loans (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 3: «Выдача книг»",
      "href": "topic-09.html#practical-03"
    }
  },
  {
    "id": "016",
    "title": "Выдача книг · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "03. Выдача книг",
    "prompt": "Выведите список выдач из loans с названием/номером из book_copies и ФИО из readers. Столбцы строго в порядке: id, object_name, full_name, issued_on, loan_days, fine_kopecks, status. Отсортируйте по issued_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE book_copies (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    author TEXT NOT NULL,\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE readers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    reader_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE loans (\n    id INTEGER PRIMARY KEY,\n    copy_id INTEGER NOT NULL REFERENCES book_copies(id) ON DELETE RESTRICT,\n    reader_id INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,\n    issued_on TEXT NOT NULL,\n    loan_days INTEGER NOT NULL CHECK(typeof(loan_days) = 'integer' AND loan_days > 0),\n    fine_kopecks INTEGER NOT NULL CHECK(typeof(fine_kopecks) = 'integer' AND fine_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'issued'\n        CHECK(status IN ('issued', 'returned', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Учебники'),\n    (2, 'Проза'),\n    (3, 'Фантастика');\n\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES\n    (1, 'Базы данных', 'O01', 'Автор', 1),\n    (2, 'Алгоритмы', 'O02', 'Автор', 1),\n    (3, 'Тихий берег', 'O03', 'Автор', 2),\n    (4, 'Северный ветер', 'O04', 'Автор', 2),\n    (5, 'Орбита Марса', 'O05', 'Автор', 3);\n\nINSERT INTO readers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO loans\n    (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'returned'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'returned'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'returned'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'returned'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'issued'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.issued_on, f.loan_days, f.fine_kopecks, f.status\nFROM loans AS f\nJOIN book_copies AS o ON o.id = f.copy_id\nJOIN readers AS u ON u.id = f.reader_id\nORDER BY f.issued_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица loans ссылается сразу на book_copies (через copy_id) и readers (через reader_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.issued_on, f.loan_days, f.fine_kopecks, f.status\nFROM loans AS f\nJOIN book_copies AS o ON ...\nJOIN readers AS u ON ...\nORDER BY f.issued_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 3: «Выдача книг»",
      "href": "topic-09.html#practical-03"
    }
  },
  {
    "id": "017",
    "title": "Выдача книг · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "03. Выдача книг",
    "prompt": "Найдите записи из loans выбранной группы (genre_id = 1 в таблице book_copies) за октябрь 2026 года со статусом 'returned' и fine_kopecks > 0. Верните все столбцы таблицы loans (f.*).",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE book_copies (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    author TEXT NOT NULL,\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE readers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    reader_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE loans (\n    id INTEGER PRIMARY KEY,\n    copy_id INTEGER NOT NULL REFERENCES book_copies(id) ON DELETE RESTRICT,\n    reader_id INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,\n    issued_on TEXT NOT NULL,\n    loan_days INTEGER NOT NULL CHECK(typeof(loan_days) = 'integer' AND loan_days > 0),\n    fine_kopecks INTEGER NOT NULL CHECK(typeof(fine_kopecks) = 'integer' AND fine_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'issued'\n        CHECK(status IN ('issued', 'returned', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Учебники'),\n    (2, 'Проза'),\n    (3, 'Фантастика');\n\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES\n    (1, 'Базы данных', 'O01', 'Автор', 1),\n    (2, 'Алгоритмы', 'O02', 'Автор', 1),\n    (3, 'Тихий берег', 'O03', 'Автор', 2),\n    (4, 'Северный ветер', 'O04', 'Автор', 2),\n    (5, 'Орбита Марса', 'O05', 'Автор', 3);\n\nINSERT INTO readers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO loans\n    (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'returned'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'returned'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'returned'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'returned'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'issued'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM loans AS f\nJOIN book_copies AS o ON o.id = f.copy_id\nWHERE o.genre_id = 1 AND f.status = 'returned' AND f.fine_kopecks > 0\n  AND f.issued_on >= '2026-10-01' AND f.issued_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините loans с book_copies, чтобы проверить genre_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM loans AS f\nJOIN book_copies AS o ON o.id = f.copy_id\nWHERE o.genre_id = 1 AND f.status = 'returned' AND f.fine_kopecks > 0\n  AND f.issued_on >= '2026-10-01' AND f.issued_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 3: «Выдача книг»",
      "href": "topic-09.html#practical-03"
    }
  },
  {
    "id": "018",
    "title": "Выдача книг · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "03. Выдача книг",
    "prompt": "Для участников из readers, имеющих не менее двух записей со статусом 'returned' в loans, выведите: id, full_name, количество таких записей и сумму поля fine_kopecks.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE book_copies (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    author TEXT NOT NULL,\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE readers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    reader_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE loans (\n    id INTEGER PRIMARY KEY,\n    copy_id INTEGER NOT NULL REFERENCES book_copies(id) ON DELETE RESTRICT,\n    reader_id INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,\n    issued_on TEXT NOT NULL,\n    loan_days INTEGER NOT NULL CHECK(typeof(loan_days) = 'integer' AND loan_days > 0),\n    fine_kopecks INTEGER NOT NULL CHECK(typeof(fine_kopecks) = 'integer' AND fine_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'issued'\n        CHECK(status IN ('issued', 'returned', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Учебники'),\n    (2, 'Проза'),\n    (3, 'Фантастика');\n\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES\n    (1, 'Базы данных', 'O01', 'Автор', 1),\n    (2, 'Алгоритмы', 'O02', 'Автор', 1),\n    (3, 'Тихий берег', 'O03', 'Автор', 2),\n    (4, 'Северный ветер', 'O04', 'Автор', 2),\n    (5, 'Орбита Марса', 'O05', 'Автор', 3);\n\nINSERT INTO readers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO loans\n    (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'returned'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'returned'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'returned'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'returned'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'issued'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.fine_kopecks) AS amount_kopecks\nFROM readers AS u\nJOIN loans AS f ON f.reader_id = u.id\nWHERE f.status = 'returned'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'returned' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.fine_kopecks) AS amount_kopecks\nFROM readers AS u\nJOIN loans AS f ON f.reader_id = u.id\nWHERE f.status = 'returned'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 3: «Выдача книг»",
      "href": "topic-09.html#practical-03"
    }
  },
  {
    "id": "019",
    "title": "Выдача книг · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "03. Выдача книг",
    "prompt": "Найдите участников из таблицы readers, у которых нет ни одной записи в loans (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE book_copies (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    author TEXT NOT NULL,\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE readers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    reader_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE loans (\n    id INTEGER PRIMARY KEY,\n    copy_id INTEGER NOT NULL REFERENCES book_copies(id) ON DELETE RESTRICT,\n    reader_id INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,\n    issued_on TEXT NOT NULL,\n    loan_days INTEGER NOT NULL CHECK(typeof(loan_days) = 'integer' AND loan_days > 0),\n    fine_kopecks INTEGER NOT NULL CHECK(typeof(fine_kopecks) = 'integer' AND fine_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'issued'\n        CHECK(status IN ('issued', 'returned', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Учебники'),\n    (2, 'Проза'),\n    (3, 'Фантастика');\n\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES\n    (1, 'Базы данных', 'O01', 'Автор', 1),\n    (2, 'Алгоритмы', 'O02', 'Автор', 1),\n    (3, 'Тихий берег', 'O03', 'Автор', 2),\n    (4, 'Северный ветер', 'O04', 'Автор', 2),\n    (5, 'Орбита Марса', 'O05', 'Автор', 3);\n\nINSERT INTO readers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO loans\n    (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'returned'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'returned'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'returned'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'returned'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'issued'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM readers AS u\nWHERE NOT EXISTS (SELECT 1 FROM loans AS f WHERE f.reader_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в loans через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM readers AS u\nWHERE NOT EXISTS (SELECT 1 FROM loans AS f WHERE f.reader_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 3: «Выдача книг»",
      "href": "topic-09.html#practical-03"
    }
  },
  {
    "id": "020",
    "title": "Выдача книг · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "03. Выдача книг",
    "prompt": "Найдите записи в loans со статусом 'returned', у которых значение fine_kopecks строго больше среднего fine_kopecks среди всех записей со статусом 'returned'. Выведите id и fine_kopecks.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE book_copies (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    author TEXT NOT NULL,\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE readers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    reader_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE loans (\n    id INTEGER PRIMARY KEY,\n    copy_id INTEGER NOT NULL REFERENCES book_copies(id) ON DELETE RESTRICT,\n    reader_id INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,\n    issued_on TEXT NOT NULL,\n    loan_days INTEGER NOT NULL CHECK(typeof(loan_days) = 'integer' AND loan_days > 0),\n    fine_kopecks INTEGER NOT NULL CHECK(typeof(fine_kopecks) = 'integer' AND fine_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'issued'\n        CHECK(status IN ('issued', 'returned', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Учебники'),\n    (2, 'Проза'),\n    (3, 'Фантастика');\n\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES\n    (1, 'Базы данных', 'O01', 'Автор', 1),\n    (2, 'Алгоритмы', 'O02', 'Автор', 1),\n    (3, 'Тихий берег', 'O03', 'Автор', 2),\n    (4, 'Северный ветер', 'O04', 'Автор', 2),\n    (5, 'Орбита Марса', 'O05', 'Автор', 3);\n\nINSERT INTO readers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO loans\n    (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'returned'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'returned'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'returned'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'returned'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'issued'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.fine_kopecks\nFROM loans AS f\nWHERE f.status = 'returned'\n  AND f.fine_kopecks > (SELECT AVG(fine_kopecks) FROM loans WHERE status = 'returned')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(fine_kopecks) тоже обязательно укажите WHERE status = 'returned'.",
      "skeleton": "SELECT id, fine_kopecks\nFROM loans\nWHERE status = 'returned'\n  AND fine_kopecks > (SELECT AVG(fine_kopecks) FROM loans WHERE status = 'returned');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'returned'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 3: «Выдача книг»",
      "href": "topic-09.html#practical-03"
    }
  },
  {
    "id": "021",
    "title": "Выдача книг · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "03. Выдача книг",
    "prompt": "Выполните одной транзакцией: добавьте в loans запись с id = 7 (copy_id = 4, reader_id = 3, issued_on = '2026-10-22', loan_days = 2, fine_kopecks = 40000, начальный статус 'issued' по умолчанию), затем измените её статус на 'returned' (проверив id = 7 AND status = 'issued') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE book_copies (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    author TEXT NOT NULL,\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE readers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    reader_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE loans (\n    id INTEGER PRIMARY KEY,\n    copy_id INTEGER NOT NULL REFERENCES book_copies(id) ON DELETE RESTRICT,\n    reader_id INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,\n    issued_on TEXT NOT NULL,\n    loan_days INTEGER NOT NULL CHECK(typeof(loan_days) = 'integer' AND loan_days > 0),\n    fine_kopecks INTEGER NOT NULL CHECK(typeof(fine_kopecks) = 'integer' AND fine_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'issued'\n        CHECK(status IN ('issued', 'returned', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Учебники'),\n    (2, 'Проза'),\n    (3, 'Фантастика');\n\nINSERT INTO book_copies (id, name, inventory_number, author, genre_id) VALUES\n    (1, 'Базы данных', 'O01', 'Автор', 1),\n    (2, 'Алгоритмы', 'O02', 'Автор', 1),\n    (3, 'Тихий берег', 'O03', 'Автор', 2),\n    (4, 'Северный ветер', 'O04', 'Автор', 2),\n    (5, 'Орбита Марса', 'O05', 'Автор', 3);\n\nINSERT INTO readers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO loans\n    (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'returned'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'returned'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'returned'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'returned'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'issued'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO loans (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE loans SET status = 'returned' WHERE id = 7 AND status = 'issued';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO loans (id, copy_id, reader_id, issued_on, loan_days, fine_kopecks) VALUES (...);\nUPDATE loans SET status = 'returned' WHERE id = 7 AND status = 'issued';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, copy_id, reader_id, issued_on, loan_days, fine_kopecks, status FROM loans ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 3: «Выдача книг»",
      "href": "topic-09.html#practical-03"
    }
  },
  {
    "id": "022",
    "title": "Продажи товаров · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "04. Продажи товаров",
    "prompt": "Создайте 4 таблицы базы «Продажи товаров» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) categories (id, name UNIQUE);\n2) products (id, name, sku (уникальный), current_price_kopecks (целое >= 0), category_id (FK на categories с ON DELETE RESTRICT));\n3) buyers (id, full_name, card_number UNIQUE, phone NULLABLE);\n4) sales (id, product_id (FK), buyer_id (FK), recorded_on (TEXT), units (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'completed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    sku TEXT NOT NULL UNIQUE,\n    current_price_kopecks INTEGER NOT NULL CHECK(typeof(current_price_kopecks)='integer' AND current_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE buyers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE sales (\n    id INTEGER PRIMARY KEY,\n    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,\n    buyer_id INTEGER NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    units INTEGER NOT NULL CHECK(typeof(units) = 'integer' AND units > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (categories, buyers) к products и таблице событий sales. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE products (... REFERENCES categories(id) ON DELETE RESTRICT);\nCREATE TABLE buyers (...);\nCREATE TABLE sales (... CHECK(status IN ('planned', 'completed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "categories",
        "products",
        "buyers",
        "sales"
      ],
      "probes": [
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест');\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO buyers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO sales (id, product_id, buyer_id, recorded_on, units, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM sales WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест');\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO buyers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO sales (id, product_id, buyer_id, recorded_on, units, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест');\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO buyers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO sales (id, product_id, buyer_id, recorded_on, units, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест');\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO buyers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO sales (id, product_id, buyer_id, recorded_on, units, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 4: «Продажи товаров»",
      "href": "topic-09.html#practical-04"
    }
  },
  {
    "id": "023",
    "title": "Продажи товаров · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "04. Продажи товаров",
    "prompt": "Выведите список продаж из sales с названием/номером из products и ФИО из buyers. Столбцы строго в порядке: id, object_name, full_name, recorded_on, units, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    sku TEXT NOT NULL UNIQUE,\n    current_price_kopecks INTEGER NOT NULL CHECK(typeof(current_price_kopecks)='integer' AND current_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE buyers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE sales (\n    id INTEGER PRIMARY KEY,\n    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,\n    buyer_id INTEGER NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    units INTEGER NOT NULL CHECK(typeof(units) = 'integer' AND units > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Электроника'),\n    (2, 'Канцтовары'),\n    (3, 'Книги');\n\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES\n    (1, 'Клавиатура', 'O01', 50000, 1),\n    (2, 'Мышь', 'O02', 50000, 1),\n    (3, 'Ежедневник', 'O03', 100000, 2),\n    (4, 'Набор ручек', 'O04', 100000, 2),\n    (5, 'Справочник SQL', 'O05', 150000, 3);\n\nINSERT INTO buyers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO sales\n    (id, product_id, buyer_id, recorded_on, units, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.units, f.total_kopecks, f.status\nFROM sales AS f\nJOIN products AS o ON o.id = f.product_id\nJOIN buyers AS u ON u.id = f.buyer_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица sales ссылается сразу на products (через product_id) и buyers (через buyer_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.units, f.total_kopecks, f.status\nFROM sales AS f\nJOIN products AS o ON ...\nJOIN buyers AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 4: «Продажи товаров»",
      "href": "topic-09.html#practical-04"
    }
  },
  {
    "id": "024",
    "title": "Продажи товаров · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "04. Продажи товаров",
    "prompt": "Найдите записи из sales выбранной группы (category_id = 1 в таблице products) за октябрь 2026 года со статусом 'completed' и total_kopecks > 0. Верните все столбцы таблицы sales (f.*).",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    sku TEXT NOT NULL UNIQUE,\n    current_price_kopecks INTEGER NOT NULL CHECK(typeof(current_price_kopecks)='integer' AND current_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE buyers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE sales (\n    id INTEGER PRIMARY KEY,\n    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,\n    buyer_id INTEGER NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    units INTEGER NOT NULL CHECK(typeof(units) = 'integer' AND units > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Электроника'),\n    (2, 'Канцтовары'),\n    (3, 'Книги');\n\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES\n    (1, 'Клавиатура', 'O01', 50000, 1),\n    (2, 'Мышь', 'O02', 50000, 1),\n    (3, 'Ежедневник', 'O03', 100000, 2),\n    (4, 'Набор ручек', 'O04', 100000, 2),\n    (5, 'Справочник SQL', 'O05', 150000, 3);\n\nINSERT INTO buyers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO sales\n    (id, product_id, buyer_id, recorded_on, units, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM sales AS f\nJOIN products AS o ON o.id = f.product_id\nWHERE o.category_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините sales с products, чтобы проверить category_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM sales AS f\nJOIN products AS o ON o.id = f.product_id\nWHERE o.category_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 4: «Продажи товаров»",
      "href": "topic-09.html#practical-04"
    }
  },
  {
    "id": "025",
    "title": "Продажи товаров · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "04. Продажи товаров",
    "prompt": "Для участников из buyers, имеющих не менее двух записей со статусом 'completed' в sales, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    sku TEXT NOT NULL UNIQUE,\n    current_price_kopecks INTEGER NOT NULL CHECK(typeof(current_price_kopecks)='integer' AND current_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE buyers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE sales (\n    id INTEGER PRIMARY KEY,\n    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,\n    buyer_id INTEGER NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    units INTEGER NOT NULL CHECK(typeof(units) = 'integer' AND units > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Электроника'),\n    (2, 'Канцтовары'),\n    (3, 'Книги');\n\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES\n    (1, 'Клавиатура', 'O01', 50000, 1),\n    (2, 'Мышь', 'O02', 50000, 1),\n    (3, 'Ежедневник', 'O03', 100000, 2),\n    (4, 'Набор ручек', 'O04', 100000, 2),\n    (5, 'Справочник SQL', 'O05', 150000, 3);\n\nINSERT INTO buyers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO sales\n    (id, product_id, buyer_id, recorded_on, units, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM buyers AS u\nJOIN sales AS f ON f.buyer_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'completed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM buyers AS u\nJOIN sales AS f ON f.buyer_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 4: «Продажи товаров»",
      "href": "topic-09.html#practical-04"
    }
  },
  {
    "id": "026",
    "title": "Продажи товаров · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "04. Продажи товаров",
    "prompt": "Найдите участников из таблицы buyers, у которых нет ни одной записи в sales (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    sku TEXT NOT NULL UNIQUE,\n    current_price_kopecks INTEGER NOT NULL CHECK(typeof(current_price_kopecks)='integer' AND current_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE buyers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE sales (\n    id INTEGER PRIMARY KEY,\n    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,\n    buyer_id INTEGER NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    units INTEGER NOT NULL CHECK(typeof(units) = 'integer' AND units > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Электроника'),\n    (2, 'Канцтовары'),\n    (3, 'Книги');\n\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES\n    (1, 'Клавиатура', 'O01', 50000, 1),\n    (2, 'Мышь', 'O02', 50000, 1),\n    (3, 'Ежедневник', 'O03', 100000, 2),\n    (4, 'Набор ручек', 'O04', 100000, 2),\n    (5, 'Справочник SQL', 'O05', 150000, 3);\n\nINSERT INTO buyers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO sales\n    (id, product_id, buyer_id, recorded_on, units, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM buyers AS u\nWHERE NOT EXISTS (SELECT 1 FROM sales AS f WHERE f.buyer_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в sales через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM buyers AS u\nWHERE NOT EXISTS (SELECT 1 FROM sales AS f WHERE f.buyer_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 4: «Продажи товаров»",
      "href": "topic-09.html#practical-04"
    }
  },
  {
    "id": "027",
    "title": "Продажи товаров · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "04. Продажи товаров",
    "prompt": "Найдите записи в sales со статусом 'completed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'completed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    sku TEXT NOT NULL UNIQUE,\n    current_price_kopecks INTEGER NOT NULL CHECK(typeof(current_price_kopecks)='integer' AND current_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE buyers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE sales (\n    id INTEGER PRIMARY KEY,\n    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,\n    buyer_id INTEGER NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    units INTEGER NOT NULL CHECK(typeof(units) = 'integer' AND units > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Электроника'),\n    (2, 'Канцтовары'),\n    (3, 'Книги');\n\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES\n    (1, 'Клавиатура', 'O01', 50000, 1),\n    (2, 'Мышь', 'O02', 50000, 1),\n    (3, 'Ежедневник', 'O03', 100000, 2),\n    (4, 'Набор ручек', 'O04', 100000, 2),\n    (5, 'Справочник SQL', 'O05', 150000, 3);\n\nINSERT INTO buyers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO sales\n    (id, product_id, buyer_id, recorded_on, units, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM sales AS f\nWHERE f.status = 'completed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM sales WHERE status = 'completed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'completed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM sales\nWHERE status = 'completed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM sales WHERE status = 'completed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'completed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 4: «Продажи товаров»",
      "href": "topic-09.html#practical-04"
    }
  },
  {
    "id": "028",
    "title": "Продажи товаров · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "04. Продажи товаров",
    "prompt": "Выполните одной транзакцией: добавьте в sales запись с id = 7 (product_id = 4, buyer_id = 3, recorded_on = '2026-10-22', units = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'completed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    sku TEXT NOT NULL UNIQUE,\n    current_price_kopecks INTEGER NOT NULL CHECK(typeof(current_price_kopecks)='integer' AND current_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE buyers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    card_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE sales (\n    id INTEGER PRIMARY KEY,\n    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,\n    buyer_id INTEGER NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    units INTEGER NOT NULL CHECK(typeof(units) = 'integer' AND units > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Электроника'),\n    (2, 'Канцтовары'),\n    (3, 'Книги');\n\nINSERT INTO products (id, name, sku, current_price_kopecks, category_id) VALUES\n    (1, 'Клавиатура', 'O01', 50000, 1),\n    (2, 'Мышь', 'O02', 50000, 1),\n    (3, 'Ежедневник', 'O03', 100000, 2),\n    (4, 'Набор ручек', 'O04', 100000, 2),\n    (5, 'Справочник SQL', 'O05', 150000, 3);\n\nINSERT INTO buyers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO sales\n    (id, product_id, buyer_id, recorded_on, units, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO sales (id, product_id, buyer_id, recorded_on, units, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE sales SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO sales (id, product_id, buyer_id, recorded_on, units, total_kopecks) VALUES (...);\nUPDATE sales SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, product_id, buyer_id, recorded_on, units, total_kopecks, status FROM sales ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 4: «Продажи товаров»",
      "href": "topic-09.html#practical-04"
    }
  },
  {
    "id": "029",
    "title": "Гостиница · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "05. Гостиница",
    "prompt": "Создайте 4 таблицы базы «Гостиница» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) room_types (id, name UNIQUE);\n2) rooms (id, room_number (уникальное), daily_price_kopecks (целое >= 0), room_type_id (FK на room_types с ON DELETE RESTRICT));\n3) guests (id, full_name, guest_code UNIQUE, phone NULLABLE);\n4) bookings (id, room_id (FK), guest_id (FK), arrival_on (TEXT), nights (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'finished', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE room_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE rooms (\n    id INTEGER PRIMARY KEY,\n    room_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    room_type_id INTEGER NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE guests (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    guest_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,\n    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,\n    arrival_on TEXT NOT NULL,\n    nights INTEGER NOT NULL CHECK(typeof(nights) = 'integer' AND nights > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (room_types, guests) к rooms и таблице событий bookings. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE room_types (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE rooms (... REFERENCES room_types(id) ON DELETE RESTRICT);\nCREATE TABLE guests (...);\nCREATE TABLE bookings (... CHECK(status IN ('planned', 'finished', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "room_types",
        "rooms",
        "guests",
        "bookings"
      ],
      "probes": [
        {
          "sql": "INSERT INTO room_types VALUES (1, 'Тест');\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES (1, '101', 50000, 1);\nINSERT INTO guests VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO bookings (id, room_id, guest_id, arrival_on, nights, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM bookings WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO room_types VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO room_types VALUES (1, 'Тест');\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES (1, '101', 50000, 1);\nINSERT INTO guests VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO bookings (id, room_id, guest_id, arrival_on, nights, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO room_types VALUES (1, 'Тест');\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES (1, '101', 50000, 1);\nINSERT INTO guests VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO bookings (id, room_id, guest_id, arrival_on, nights, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO room_types VALUES (1, 'Тест');\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES (1, '101', 50000, 1);\nINSERT INTO guests VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO bookings (id, room_id, guest_id, arrival_on, nights, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 5: «Гостиница»",
      "href": "topic-09.html#practical-05"
    }
  },
  {
    "id": "030",
    "title": "Гостиница · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "05. Гостиница",
    "prompt": "Выведите список бронирований из bookings с названием/номером из rooms и ФИО из guests. Столбцы строго в порядке: id, object_name, full_name, arrival_on, nights, total_kopecks, status. Отсортируйте по arrival_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE room_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE rooms (\n    id INTEGER PRIMARY KEY,\n    room_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    room_type_id INTEGER NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE guests (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    guest_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,\n    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,\n    arrival_on TEXT NOT NULL,\n    nights INTEGER NOT NULL CHECK(typeof(nights) = 'integer' AND nights > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO room_types VALUES\n    (1, 'Эконом'),\n    (2, 'Комфорт'),\n    (3, 'Люкс');\n\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES\n    (1, '101', 50000, 1),\n    (2, '102', 50000, 1),\n    (3, '201', 100000, 2),\n    (4, '202', 100000, 2),\n    (5, '301', 150000, 3);\n\nINSERT INTO guests VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, room_id, guest_id, arrival_on, nights, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.room_number AS object_name, u.full_name,\n       f.arrival_on, f.nights, f.total_kopecks, f.status\nFROM bookings AS f\nJOIN rooms AS o ON o.id = f.room_id\nJOIN guests AS u ON u.id = f.guest_id\nORDER BY f.arrival_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица bookings ссылается сразу на rooms (через room_id) и guests (через guest_id).",
      "skeleton": "SELECT f.id, o.room_number AS object_name, u.full_name, f.arrival_on, f.nights, f.total_kopecks, f.status\nFROM bookings AS f\nJOIN rooms AS o ON ...\nJOIN guests AS u ON ...\nORDER BY f.arrival_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 5: «Гостиница»",
      "href": "topic-09.html#practical-05"
    }
  },
  {
    "id": "031",
    "title": "Гостиница · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "05. Гостиница",
    "prompt": "Найдите записи из bookings выбранной группы (room_type_id = 1 в таблице rooms) за октябрь 2026 года со статусом 'finished' и total_kopecks > 0. Верните все столбцы таблицы bookings (f.*).",
    "schema": "CREATE TABLE room_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE rooms (\n    id INTEGER PRIMARY KEY,\n    room_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    room_type_id INTEGER NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE guests (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    guest_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,\n    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,\n    arrival_on TEXT NOT NULL,\n    nights INTEGER NOT NULL CHECK(typeof(nights) = 'integer' AND nights > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO room_types VALUES\n    (1, 'Эконом'),\n    (2, 'Комфорт'),\n    (3, 'Люкс');\n\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES\n    (1, '101', 50000, 1),\n    (2, '102', 50000, 1),\n    (3, '201', 100000, 2),\n    (4, '202', 100000, 2),\n    (5, '301', 150000, 3);\n\nINSERT INTO guests VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, room_id, guest_id, arrival_on, nights, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM bookings AS f\nJOIN rooms AS o ON o.id = f.room_id\nWHERE o.room_type_id = 1 AND f.status = 'finished' AND f.total_kopecks > 0\n  AND f.arrival_on >= '2026-10-01' AND f.arrival_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините bookings с rooms, чтобы проверить room_type_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM bookings AS f\nJOIN rooms AS o ON o.id = f.room_id\nWHERE o.room_type_id = 1 AND f.status = 'finished' AND f.total_kopecks > 0\n  AND f.arrival_on >= '2026-10-01' AND f.arrival_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 5: «Гостиница»",
      "href": "topic-09.html#practical-05"
    }
  },
  {
    "id": "032",
    "title": "Гостиница · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "05. Гостиница",
    "prompt": "Для участников из guests, имеющих не менее двух записей со статусом 'finished' в bookings, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE room_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE rooms (\n    id INTEGER PRIMARY KEY,\n    room_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    room_type_id INTEGER NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE guests (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    guest_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,\n    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,\n    arrival_on TEXT NOT NULL,\n    nights INTEGER NOT NULL CHECK(typeof(nights) = 'integer' AND nights > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO room_types VALUES\n    (1, 'Эконом'),\n    (2, 'Комфорт'),\n    (3, 'Люкс');\n\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES\n    (1, '101', 50000, 1),\n    (2, '102', 50000, 1),\n    (3, '201', 100000, 2),\n    (4, '202', 100000, 2),\n    (5, '301', 150000, 3);\n\nINSERT INTO guests VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, room_id, guest_id, arrival_on, nights, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM guests AS u\nJOIN bookings AS f ON f.guest_id = u.id\nWHERE f.status = 'finished'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'finished' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM guests AS u\nJOIN bookings AS f ON f.guest_id = u.id\nWHERE f.status = 'finished'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 5: «Гостиница»",
      "href": "topic-09.html#practical-05"
    }
  },
  {
    "id": "033",
    "title": "Гостиница · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "05. Гостиница",
    "prompt": "Найдите участников из таблицы guests, у которых нет ни одной записи в bookings (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE room_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE rooms (\n    id INTEGER PRIMARY KEY,\n    room_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    room_type_id INTEGER NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE guests (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    guest_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,\n    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,\n    arrival_on TEXT NOT NULL,\n    nights INTEGER NOT NULL CHECK(typeof(nights) = 'integer' AND nights > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO room_types VALUES\n    (1, 'Эконом'),\n    (2, 'Комфорт'),\n    (3, 'Люкс');\n\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES\n    (1, '101', 50000, 1),\n    (2, '102', 50000, 1),\n    (3, '201', 100000, 2),\n    (4, '202', 100000, 2),\n    (5, '301', 150000, 3);\n\nINSERT INTO guests VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, room_id, guest_id, arrival_on, nights, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM guests AS u\nWHERE NOT EXISTS (SELECT 1 FROM bookings AS f WHERE f.guest_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в bookings через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM guests AS u\nWHERE NOT EXISTS (SELECT 1 FROM bookings AS f WHERE f.guest_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 5: «Гостиница»",
      "href": "topic-09.html#practical-05"
    }
  },
  {
    "id": "034",
    "title": "Гостиница · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "05. Гостиница",
    "prompt": "Найдите записи в bookings со статусом 'finished', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'finished'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE room_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE rooms (\n    id INTEGER PRIMARY KEY,\n    room_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    room_type_id INTEGER NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE guests (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    guest_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,\n    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,\n    arrival_on TEXT NOT NULL,\n    nights INTEGER NOT NULL CHECK(typeof(nights) = 'integer' AND nights > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO room_types VALUES\n    (1, 'Эконом'),\n    (2, 'Комфорт'),\n    (3, 'Люкс');\n\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES\n    (1, '101', 50000, 1),\n    (2, '102', 50000, 1),\n    (3, '201', 100000, 2),\n    (4, '202', 100000, 2),\n    (5, '301', 150000, 3);\n\nINSERT INTO guests VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, room_id, guest_id, arrival_on, nights, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM bookings AS f\nWHERE f.status = 'finished'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM bookings WHERE status = 'finished')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'finished'.",
      "skeleton": "SELECT id, total_kopecks\nFROM bookings\nWHERE status = 'finished'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM bookings WHERE status = 'finished');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'finished'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 5: «Гостиница»",
      "href": "topic-09.html#practical-05"
    }
  },
  {
    "id": "035",
    "title": "Гостиница · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "05. Гостиница",
    "prompt": "Выполните одной транзакцией: добавьте в bookings запись с id = 7 (room_id = 4, guest_id = 3, arrival_on = '2026-10-22', nights = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'finished' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE room_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE rooms (\n    id INTEGER PRIMARY KEY,\n    room_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    room_type_id INTEGER NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE guests (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    guest_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,\n    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE RESTRICT,\n    arrival_on TEXT NOT NULL,\n    nights INTEGER NOT NULL CHECK(typeof(nights) = 'integer' AND nights > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'finished', 'canceled'))\n);",
    "data": "INSERT INTO room_types VALUES\n    (1, 'Эконом'),\n    (2, 'Комфорт'),\n    (3, 'Люкс');\n\nINSERT INTO rooms (id, room_number, daily_price_kopecks, room_type_id) VALUES\n    (1, '101', 50000, 1),\n    (2, '102', 50000, 1),\n    (3, '201', 100000, 2),\n    (4, '202', 100000, 2),\n    (5, '301', 150000, 3);\n\nINSERT INTO guests VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, room_id, guest_id, arrival_on, nights, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'finished'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'finished'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'finished'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'finished'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO bookings (id, room_id, guest_id, arrival_on, nights, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE bookings SET status = 'finished' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO bookings (id, room_id, guest_id, arrival_on, nights, total_kopecks) VALUES (...);\nUPDATE bookings SET status = 'finished' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, room_id, guest_id, arrival_on, nights, total_kopecks, status FROM bookings ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 5: «Гостиница»",
      "href": "topic-09.html#practical-05"
    }
  },
  {
    "id": "036",
    "title": "Автосервис · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "06. Автосервис",
    "prompt": "Создайте 4 таблицы базы «Автосервис» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) service_categories (id, name UNIQUE);\n2) services (id, name, service_code (уникальный), hourly_price_kopecks (целое >= 0), category_id (FK на service_categories с ON DELETE RESTRICT));\n3) clients (id, full_name, client_code UNIQUE, phone NULLABLE);\n4) work_orders (id, service_id (FK), client_id (FK), recorded_on (TEXT), labor_hours (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'completed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE work_orders (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (service_categories, clients) к services и таблице событий work_orders. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE service_categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE services (... REFERENCES service_categories(id) ON DELETE RESTRICT);\nCREATE TABLE clients (...);\nCREATE TABLE work_orders (... CHECK(status IN ('planned', 'completed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "service_categories",
        "services",
        "clients",
        "work_orders"
      ],
      "probes": [
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест');\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO work_orders (id, service_id, client_id, recorded_on, labor_hours, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM work_orders WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест');\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO work_orders (id, service_id, client_id, recorded_on, labor_hours, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест');\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO work_orders (id, service_id, client_id, recorded_on, labor_hours, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест');\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO work_orders (id, service_id, client_id, recorded_on, labor_hours, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 6: «Автосервис»",
      "href": "topic-09.html#practical-06"
    }
  },
  {
    "id": "037",
    "title": "Автосервис · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "06. Автосервис",
    "prompt": "Выведите список заказов из work_orders с названием/номером из services и ФИО из clients. Столбцы строго в порядке: id, object_name, full_name, recorded_on, labor_hours, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE work_orders (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Диагностика'),\n    (2, 'Слесарные работы'),\n    (3, 'Шиномонтаж');\n\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES\n    (1, 'Осмотр подвески', 'O01', 50000, 1),\n    (2, 'Проверка двигателя', 'O02', 50000, 1),\n    (3, 'Замена масла', 'O03', 100000, 2),\n    (4, 'Ремонт тормозов', 'O04', 100000, 2),\n    (5, 'Балансировка колёс', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO work_orders\n    (id, service_id, client_id, recorded_on, labor_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.labor_hours, f.total_kopecks, f.status\nFROM work_orders AS f\nJOIN services AS o ON o.id = f.service_id\nJOIN clients AS u ON u.id = f.client_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица work_orders ссылается сразу на services (через service_id) и clients (через client_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.labor_hours, f.total_kopecks, f.status\nFROM work_orders AS f\nJOIN services AS o ON ...\nJOIN clients AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 6: «Автосервис»",
      "href": "topic-09.html#practical-06"
    }
  },
  {
    "id": "038",
    "title": "Автосервис · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "06. Автосервис",
    "prompt": "Найдите записи из work_orders выбранной группы (category_id = 1 в таблице services) за октябрь 2026 года со статусом 'completed' и total_kopecks > 0. Верните все столбцы таблицы work_orders (f.*).",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE work_orders (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Диагностика'),\n    (2, 'Слесарные работы'),\n    (3, 'Шиномонтаж');\n\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES\n    (1, 'Осмотр подвески', 'O01', 50000, 1),\n    (2, 'Проверка двигателя', 'O02', 50000, 1),\n    (3, 'Замена масла', 'O03', 100000, 2),\n    (4, 'Ремонт тормозов', 'O04', 100000, 2),\n    (5, 'Балансировка колёс', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO work_orders\n    (id, service_id, client_id, recorded_on, labor_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM work_orders AS f\nJOIN services AS o ON o.id = f.service_id\nWHERE o.category_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините work_orders с services, чтобы проверить category_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM work_orders AS f\nJOIN services AS o ON o.id = f.service_id\nWHERE o.category_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 6: «Автосервис»",
      "href": "topic-09.html#practical-06"
    }
  },
  {
    "id": "039",
    "title": "Автосервис · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "06. Автосервис",
    "prompt": "Для участников из clients, имеющих не менее двух записей со статусом 'completed' в work_orders, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE work_orders (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Диагностика'),\n    (2, 'Слесарные работы'),\n    (3, 'Шиномонтаж');\n\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES\n    (1, 'Осмотр подвески', 'O01', 50000, 1),\n    (2, 'Проверка двигателя', 'O02', 50000, 1),\n    (3, 'Замена масла', 'O03', 100000, 2),\n    (4, 'Ремонт тормозов', 'O04', 100000, 2),\n    (5, 'Балансировка колёс', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO work_orders\n    (id, service_id, client_id, recorded_on, labor_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN work_orders AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'completed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN work_orders AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 6: «Автосервис»",
      "href": "topic-09.html#practical-06"
    }
  },
  {
    "id": "040",
    "title": "Автосервис · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "06. Автосервис",
    "prompt": "Найдите участников из таблицы clients, у которых нет ни одной записи в work_orders (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE work_orders (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Диагностика'),\n    (2, 'Слесарные работы'),\n    (3, 'Шиномонтаж');\n\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES\n    (1, 'Осмотр подвески', 'O01', 50000, 1),\n    (2, 'Проверка двигателя', 'O02', 50000, 1),\n    (3, 'Замена масла', 'O03', 100000, 2),\n    (4, 'Ремонт тормозов', 'O04', 100000, 2),\n    (5, 'Балансировка колёс', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO work_orders\n    (id, service_id, client_id, recorded_on, labor_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM work_orders AS f WHERE f.client_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в work_orders через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM work_orders AS f WHERE f.client_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 6: «Автосервис»",
      "href": "topic-09.html#practical-06"
    }
  },
  {
    "id": "041",
    "title": "Автосервис · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "06. Автосервис",
    "prompt": "Найдите записи в work_orders со статусом 'completed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'completed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE work_orders (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Диагностика'),\n    (2, 'Слесарные работы'),\n    (3, 'Шиномонтаж');\n\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES\n    (1, 'Осмотр подвески', 'O01', 50000, 1),\n    (2, 'Проверка двигателя', 'O02', 50000, 1),\n    (3, 'Замена масла', 'O03', 100000, 2),\n    (4, 'Ремонт тормозов', 'O04', 100000, 2),\n    (5, 'Балансировка колёс', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO work_orders\n    (id, service_id, client_id, recorded_on, labor_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM work_orders AS f\nWHERE f.status = 'completed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM work_orders WHERE status = 'completed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'completed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM work_orders\nWHERE status = 'completed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM work_orders WHERE status = 'completed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'completed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 6: «Автосервис»",
      "href": "topic-09.html#practical-06"
    }
  },
  {
    "id": "042",
    "title": "Автосервис · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "06. Автосервис",
    "prompt": "Выполните одной транзакцией: добавьте в work_orders запись с id = 7 (service_id = 4, client_id = 3, recorded_on = '2026-10-22', labor_hours = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'completed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE work_orders (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Диагностика'),\n    (2, 'Слесарные работы'),\n    (3, 'Шиномонтаж');\n\nINSERT INTO services (id, name, service_code, hourly_price_kopecks, category_id) VALUES\n    (1, 'Осмотр подвески', 'O01', 50000, 1),\n    (2, 'Проверка двигателя', 'O02', 50000, 1),\n    (3, 'Замена масла', 'O03', 100000, 2),\n    (4, 'Ремонт тормозов', 'O04', 100000, 2),\n    (5, 'Балансировка колёс', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO work_orders\n    (id, service_id, client_id, recorded_on, labor_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO work_orders (id, service_id, client_id, recorded_on, labor_hours, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE work_orders SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO work_orders (id, service_id, client_id, recorded_on, labor_hours, total_kopecks) VALUES (...);\nUPDATE work_orders SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, service_id, client_id, recorded_on, labor_hours, total_kopecks, status FROM work_orders ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 6: «Автосервис»",
      "href": "topic-09.html#practical-06"
    }
  },
  {
    "id": "043",
    "title": "Кинотеатр · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "07. Кинотеатр",
    "prompt": "Создайте 4 таблицы базы «Кинотеатр» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) genres (id, name UNIQUE);\n2) films (id, name, film_code (уникальный), duration_minutes (целое >= 0), genre_id (FK на genres с ON DELETE RESTRICT));\n3) viewers (id, full_name, viewer_code UNIQUE, phone NULLABLE);\n4) ticket_bookings (id, film_id (FK), viewer_id (FK), booked_on (TEXT), tickets (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'reserved', CHECK в ('reserved', 'purchased', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE films (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    film_code TEXT NOT NULL UNIQUE,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes)='integer' AND duration_minutes >= 0),\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE viewers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    viewer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE ticket_bookings (\n    id INTEGER PRIMARY KEY,\n    film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE RESTRICT,\n    viewer_id INTEGER NOT NULL REFERENCES viewers(id) ON DELETE RESTRICT,\n    booked_on TEXT NOT NULL,\n    tickets INTEGER NOT NULL CHECK(typeof(tickets) = 'integer' AND tickets > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'reserved'\n        CHECK(status IN ('reserved', 'purchased', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (genres, viewers) к films и таблице событий ticket_bookings. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE genres (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE films (... REFERENCES genres(id) ON DELETE RESTRICT);\nCREATE TABLE viewers (...);\nCREATE TABLE ticket_bookings (... CHECK(status IN ('reserved', 'purchased', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "genres",
        "films",
        "viewers",
        "ticket_bookings"
      ],
      "probes": [
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест');\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES (1, 'Объект А', 'O01', 110, 1);\nINSERT INTO viewers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO ticket_bookings (id, film_id, viewer_id, booked_on, tickets, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM ticket_bookings WHERE id = 1;",
          "result": [
            [
              "reserved"
            ]
          ]
        },
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест');\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES (1, 'Объект А', 'O01', 110, 1);\nINSERT INTO viewers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO ticket_bookings (id, film_id, viewer_id, booked_on, tickets, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест');\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES (1, 'Объект А', 'O01', 110, 1);\nINSERT INTO viewers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO ticket_bookings (id, film_id, viewer_id, booked_on, tickets, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO genres VALUES (1, 'Тест');\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES (1, 'Объект А', 'O01', 110, 1);\nINSERT INTO viewers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO ticket_bookings (id, film_id, viewer_id, booked_on, tickets, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 7: «Кинотеатр»",
      "href": "topic-09.html#practical-07"
    }
  },
  {
    "id": "044",
    "title": "Кинотеатр · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "07. Кинотеатр",
    "prompt": "Выведите список броней из ticket_bookings с названием/номером из films и ФИО из viewers. Столбцы строго в порядке: id, object_name, full_name, booked_on, tickets, total_kopecks, status. Отсортируйте по booked_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE films (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    film_code TEXT NOT NULL UNIQUE,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes)='integer' AND duration_minutes >= 0),\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE viewers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    viewer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE ticket_bookings (\n    id INTEGER PRIMARY KEY,\n    film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE RESTRICT,\n    viewer_id INTEGER NOT NULL REFERENCES viewers(id) ON DELETE RESTRICT,\n    booked_on TEXT NOT NULL,\n    tickets INTEGER NOT NULL CHECK(typeof(tickets) = 'integer' AND tickets > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'reserved'\n        CHECK(status IN ('reserved', 'purchased', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Фантастика'),\n    (2, 'Драма'),\n    (3, 'Комедия');\n\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES\n    (1, 'Горизонт', 'O01', 110, 1),\n    (2, 'Сигнал с орбиты', 'O02', 120, 1),\n    (3, 'Тихий город', 'O03', 130, 2),\n    (4, 'Старый мост', 'O04', 140, 2),\n    (5, 'Выходной', 'O05', 150, 3);\n\nINSERT INTO viewers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO ticket_bookings\n    (id, film_id, viewer_id, booked_on, tickets, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'purchased'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'purchased'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'purchased'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'purchased'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'reserved'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.booked_on, f.tickets, f.total_kopecks, f.status\nFROM ticket_bookings AS f\nJOIN films AS o ON o.id = f.film_id\nJOIN viewers AS u ON u.id = f.viewer_id\nORDER BY f.booked_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица ticket_bookings ссылается сразу на films (через film_id) и viewers (через viewer_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.booked_on, f.tickets, f.total_kopecks, f.status\nFROM ticket_bookings AS f\nJOIN films AS o ON ...\nJOIN viewers AS u ON ...\nORDER BY f.booked_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 7: «Кинотеатр»",
      "href": "topic-09.html#practical-07"
    }
  },
  {
    "id": "045",
    "title": "Кинотеатр · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "07. Кинотеатр",
    "prompt": "Найдите записи из ticket_bookings выбранной группы (genre_id = 1 в таблице films) за октябрь 2026 года со статусом 'purchased' и total_kopecks > 0. Верните все столбцы таблицы ticket_bookings (f.*).",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE films (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    film_code TEXT NOT NULL UNIQUE,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes)='integer' AND duration_minutes >= 0),\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE viewers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    viewer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE ticket_bookings (\n    id INTEGER PRIMARY KEY,\n    film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE RESTRICT,\n    viewer_id INTEGER NOT NULL REFERENCES viewers(id) ON DELETE RESTRICT,\n    booked_on TEXT NOT NULL,\n    tickets INTEGER NOT NULL CHECK(typeof(tickets) = 'integer' AND tickets > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'reserved'\n        CHECK(status IN ('reserved', 'purchased', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Фантастика'),\n    (2, 'Драма'),\n    (3, 'Комедия');\n\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES\n    (1, 'Горизонт', 'O01', 110, 1),\n    (2, 'Сигнал с орбиты', 'O02', 120, 1),\n    (3, 'Тихий город', 'O03', 130, 2),\n    (4, 'Старый мост', 'O04', 140, 2),\n    (5, 'Выходной', 'O05', 150, 3);\n\nINSERT INTO viewers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO ticket_bookings\n    (id, film_id, viewer_id, booked_on, tickets, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'purchased'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'purchased'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'purchased'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'purchased'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'reserved'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM ticket_bookings AS f\nJOIN films AS o ON o.id = f.film_id\nWHERE o.genre_id = 1 AND f.status = 'purchased' AND f.total_kopecks > 0\n  AND f.booked_on >= '2026-10-01' AND f.booked_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините ticket_bookings с films, чтобы проверить genre_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM ticket_bookings AS f\nJOIN films AS o ON o.id = f.film_id\nWHERE o.genre_id = 1 AND f.status = 'purchased' AND f.total_kopecks > 0\n  AND f.booked_on >= '2026-10-01' AND f.booked_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 7: «Кинотеатр»",
      "href": "topic-09.html#practical-07"
    }
  },
  {
    "id": "046",
    "title": "Кинотеатр · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "07. Кинотеатр",
    "prompt": "Для участников из viewers, имеющих не менее двух записей со статусом 'purchased' в ticket_bookings, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE films (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    film_code TEXT NOT NULL UNIQUE,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes)='integer' AND duration_minutes >= 0),\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE viewers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    viewer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE ticket_bookings (\n    id INTEGER PRIMARY KEY,\n    film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE RESTRICT,\n    viewer_id INTEGER NOT NULL REFERENCES viewers(id) ON DELETE RESTRICT,\n    booked_on TEXT NOT NULL,\n    tickets INTEGER NOT NULL CHECK(typeof(tickets) = 'integer' AND tickets > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'reserved'\n        CHECK(status IN ('reserved', 'purchased', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Фантастика'),\n    (2, 'Драма'),\n    (3, 'Комедия');\n\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES\n    (1, 'Горизонт', 'O01', 110, 1),\n    (2, 'Сигнал с орбиты', 'O02', 120, 1),\n    (3, 'Тихий город', 'O03', 130, 2),\n    (4, 'Старый мост', 'O04', 140, 2),\n    (5, 'Выходной', 'O05', 150, 3);\n\nINSERT INTO viewers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO ticket_bookings\n    (id, film_id, viewer_id, booked_on, tickets, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'purchased'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'purchased'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'purchased'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'purchased'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'reserved'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM viewers AS u\nJOIN ticket_bookings AS f ON f.viewer_id = u.id\nWHERE f.status = 'purchased'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'purchased' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM viewers AS u\nJOIN ticket_bookings AS f ON f.viewer_id = u.id\nWHERE f.status = 'purchased'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 7: «Кинотеатр»",
      "href": "topic-09.html#practical-07"
    }
  },
  {
    "id": "047",
    "title": "Кинотеатр · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "07. Кинотеатр",
    "prompt": "Найдите участников из таблицы viewers, у которых нет ни одной записи в ticket_bookings (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE films (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    film_code TEXT NOT NULL UNIQUE,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes)='integer' AND duration_minutes >= 0),\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE viewers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    viewer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE ticket_bookings (\n    id INTEGER PRIMARY KEY,\n    film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE RESTRICT,\n    viewer_id INTEGER NOT NULL REFERENCES viewers(id) ON DELETE RESTRICT,\n    booked_on TEXT NOT NULL,\n    tickets INTEGER NOT NULL CHECK(typeof(tickets) = 'integer' AND tickets > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'reserved'\n        CHECK(status IN ('reserved', 'purchased', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Фантастика'),\n    (2, 'Драма'),\n    (3, 'Комедия');\n\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES\n    (1, 'Горизонт', 'O01', 110, 1),\n    (2, 'Сигнал с орбиты', 'O02', 120, 1),\n    (3, 'Тихий город', 'O03', 130, 2),\n    (4, 'Старый мост', 'O04', 140, 2),\n    (5, 'Выходной', 'O05', 150, 3);\n\nINSERT INTO viewers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO ticket_bookings\n    (id, film_id, viewer_id, booked_on, tickets, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'purchased'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'purchased'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'purchased'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'purchased'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'reserved'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM viewers AS u\nWHERE NOT EXISTS (SELECT 1 FROM ticket_bookings AS f WHERE f.viewer_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в ticket_bookings через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM viewers AS u\nWHERE NOT EXISTS (SELECT 1 FROM ticket_bookings AS f WHERE f.viewer_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 7: «Кинотеатр»",
      "href": "topic-09.html#practical-07"
    }
  },
  {
    "id": "048",
    "title": "Кинотеатр · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "07. Кинотеатр",
    "prompt": "Найдите записи в ticket_bookings со статусом 'purchased', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'purchased'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE films (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    film_code TEXT NOT NULL UNIQUE,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes)='integer' AND duration_minutes >= 0),\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE viewers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    viewer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE ticket_bookings (\n    id INTEGER PRIMARY KEY,\n    film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE RESTRICT,\n    viewer_id INTEGER NOT NULL REFERENCES viewers(id) ON DELETE RESTRICT,\n    booked_on TEXT NOT NULL,\n    tickets INTEGER NOT NULL CHECK(typeof(tickets) = 'integer' AND tickets > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'reserved'\n        CHECK(status IN ('reserved', 'purchased', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Фантастика'),\n    (2, 'Драма'),\n    (3, 'Комедия');\n\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES\n    (1, 'Горизонт', 'O01', 110, 1),\n    (2, 'Сигнал с орбиты', 'O02', 120, 1),\n    (3, 'Тихий город', 'O03', 130, 2),\n    (4, 'Старый мост', 'O04', 140, 2),\n    (5, 'Выходной', 'O05', 150, 3);\n\nINSERT INTO viewers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO ticket_bookings\n    (id, film_id, viewer_id, booked_on, tickets, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'purchased'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'purchased'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'purchased'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'purchased'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'reserved'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM ticket_bookings AS f\nWHERE f.status = 'purchased'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM ticket_bookings WHERE status = 'purchased')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'purchased'.",
      "skeleton": "SELECT id, total_kopecks\nFROM ticket_bookings\nWHERE status = 'purchased'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM ticket_bookings WHERE status = 'purchased');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'purchased'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 7: «Кинотеатр»",
      "href": "topic-09.html#practical-07"
    }
  },
  {
    "id": "049",
    "title": "Кинотеатр · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "07. Кинотеатр",
    "prompt": "Выполните одной транзакцией: добавьте в ticket_bookings запись с id = 7 (film_id = 4, viewer_id = 3, booked_on = '2026-10-22', tickets = 2, total_kopecks = 40000, начальный статус 'reserved' по умолчанию), затем измените её статус на 'purchased' (проверив id = 7 AND status = 'reserved') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE genres (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE films (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    film_code TEXT NOT NULL UNIQUE,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes)='integer' AND duration_minutes >= 0),\n    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT\n);\nCREATE TABLE viewers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    viewer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE ticket_bookings (\n    id INTEGER PRIMARY KEY,\n    film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE RESTRICT,\n    viewer_id INTEGER NOT NULL REFERENCES viewers(id) ON DELETE RESTRICT,\n    booked_on TEXT NOT NULL,\n    tickets INTEGER NOT NULL CHECK(typeof(tickets) = 'integer' AND tickets > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'reserved'\n        CHECK(status IN ('reserved', 'purchased', 'canceled'))\n);",
    "data": "INSERT INTO genres VALUES\n    (1, 'Фантастика'),\n    (2, 'Драма'),\n    (3, 'Комедия');\n\nINSERT INTO films (id, name, film_code, duration_minutes, genre_id) VALUES\n    (1, 'Горизонт', 'O01', 110, 1),\n    (2, 'Сигнал с орбиты', 'O02', 120, 1),\n    (3, 'Тихий город', 'O03', 130, 2),\n    (4, 'Старый мост', 'O04', 140, 2),\n    (5, 'Выходной', 'O05', 150, 3);\n\nINSERT INTO viewers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO ticket_bookings\n    (id, film_id, viewer_id, booked_on, tickets, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'purchased'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'purchased'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'purchased'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'purchased'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'reserved'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO ticket_bookings (id, film_id, viewer_id, booked_on, tickets, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE ticket_bookings SET status = 'purchased' WHERE id = 7 AND status = 'reserved';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO ticket_bookings (id, film_id, viewer_id, booked_on, tickets, total_kopecks) VALUES (...);\nUPDATE ticket_bookings SET status = 'purchased' WHERE id = 7 AND status = 'reserved';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, film_id, viewer_id, booked_on, tickets, total_kopecks, status FROM ticket_bookings ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 7: «Кинотеатр»",
      "href": "topic-09.html#practical-07"
    }
  },
  {
    "id": "050",
    "title": "Фитнес · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "08. Фитнес",
    "prompt": "Создайте 4 таблицы базы «Фитнес» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) directions (id, name UNIQUE);\n2) tariffs (id, name, tariff_code (уникальный), base_price_kopecks (целое >= 0), direction_id (FK на directions с ON DELETE RESTRICT));\n3) visitors (id, full_name, club_card UNIQUE, phone NULLABLE);\n4) memberships (id, tariff_id (FK), visitor_id (FK), recorded_on (TEXT), valid_days (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'applied', CHECK в ('applied', 'paid_and_issued', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE directions (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tariffs (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tariff_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    direction_id INTEGER NOT NULL REFERENCES directions(id) ON DELETE RESTRICT\n);\nCREATE TABLE visitors (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    club_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE memberships (\n    id INTEGER PRIMARY KEY,\n    tariff_id INTEGER NOT NULL REFERENCES tariffs(id) ON DELETE RESTRICT,\n    visitor_id INTEGER NOT NULL REFERENCES visitors(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    valid_days INTEGER NOT NULL CHECK(typeof(valid_days) = 'integer' AND valid_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'applied'\n        CHECK(status IN ('applied', 'paid_and_issued', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (directions, visitors) к tariffs и таблице событий memberships. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE directions (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE tariffs (... REFERENCES directions(id) ON DELETE RESTRICT);\nCREATE TABLE visitors (...);\nCREATE TABLE memberships (... CHECK(status IN ('applied', 'paid_and_issued', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "directions",
        "tariffs",
        "visitors",
        "memberships"
      ],
      "probes": [
        {
          "sql": "INSERT INTO directions VALUES (1, 'Тест');\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO visitors VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO memberships (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM memberships WHERE id = 1;",
          "result": [
            [
              "applied"
            ]
          ]
        },
        {
          "sql": "INSERT INTO directions VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO directions VALUES (1, 'Тест');\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO visitors VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO memberships (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO directions VALUES (1, 'Тест');\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO visitors VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO memberships (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO directions VALUES (1, 'Тест');\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO visitors VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO memberships (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 8: «Фитнес»",
      "href": "topic-09.html#practical-08"
    }
  },
  {
    "id": "051",
    "title": "Фитнес · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "08. Фитнес",
    "prompt": "Выведите список абонементов из memberships с названием/номером из tariffs и ФИО из visitors. Столбцы строго в порядке: id, object_name, full_name, recorded_on, valid_days, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE directions (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tariffs (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tariff_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    direction_id INTEGER NOT NULL REFERENCES directions(id) ON DELETE RESTRICT\n);\nCREATE TABLE visitors (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    club_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE memberships (\n    id INTEGER PRIMARY KEY,\n    tariff_id INTEGER NOT NULL REFERENCES tariffs(id) ON DELETE RESTRICT,\n    visitor_id INTEGER NOT NULL REFERENCES visitors(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    valid_days INTEGER NOT NULL CHECK(typeof(valid_days) = 'integer' AND valid_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'applied'\n        CHECK(status IN ('applied', 'paid_and_issued', 'canceled'))\n);",
    "data": "INSERT INTO directions VALUES\n    (1, 'Тренажёрный зал'),\n    (2, 'Бассейн'),\n    (3, 'Йога');\n\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES\n    (1, 'Утренний зал', 'O01', 50000, 1),\n    (2, 'Безлимит зал', 'O02', 50000, 1),\n    (3, 'Свободное плавание', 'O03', 100000, 2),\n    (4, 'Вечерний бассейн', 'O04', 100000, 2),\n    (5, 'Хатха-йога', 'O05', 150000, 3);\n\nINSERT INTO visitors VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO memberships\n    (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'paid_and_issued'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'paid_and_issued'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'paid_and_issued'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'paid_and_issued'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'applied'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.valid_days, f.total_kopecks, f.status\nFROM memberships AS f\nJOIN tariffs AS o ON o.id = f.tariff_id\nJOIN visitors AS u ON u.id = f.visitor_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица memberships ссылается сразу на tariffs (через tariff_id) и visitors (через visitor_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.valid_days, f.total_kopecks, f.status\nFROM memberships AS f\nJOIN tariffs AS o ON ...\nJOIN visitors AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 8: «Фитнес»",
      "href": "topic-09.html#practical-08"
    }
  },
  {
    "id": "052",
    "title": "Фитнес · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "08. Фитнес",
    "prompt": "Найдите записи из memberships выбранной группы (direction_id = 1 в таблице tariffs) за октябрь 2026 года со статусом 'paid_and_issued' и total_kopecks > 0. Верните все столбцы таблицы memberships (f.*).",
    "schema": "CREATE TABLE directions (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tariffs (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tariff_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    direction_id INTEGER NOT NULL REFERENCES directions(id) ON DELETE RESTRICT\n);\nCREATE TABLE visitors (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    club_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE memberships (\n    id INTEGER PRIMARY KEY,\n    tariff_id INTEGER NOT NULL REFERENCES tariffs(id) ON DELETE RESTRICT,\n    visitor_id INTEGER NOT NULL REFERENCES visitors(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    valid_days INTEGER NOT NULL CHECK(typeof(valid_days) = 'integer' AND valid_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'applied'\n        CHECK(status IN ('applied', 'paid_and_issued', 'canceled'))\n);",
    "data": "INSERT INTO directions VALUES\n    (1, 'Тренажёрный зал'),\n    (2, 'Бассейн'),\n    (3, 'Йога');\n\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES\n    (1, 'Утренний зал', 'O01', 50000, 1),\n    (2, 'Безлимит зал', 'O02', 50000, 1),\n    (3, 'Свободное плавание', 'O03', 100000, 2),\n    (4, 'Вечерний бассейн', 'O04', 100000, 2),\n    (5, 'Хатха-йога', 'O05', 150000, 3);\n\nINSERT INTO visitors VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO memberships\n    (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'paid_and_issued'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'paid_and_issued'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'paid_and_issued'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'paid_and_issued'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'applied'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM memberships AS f\nJOIN tariffs AS o ON o.id = f.tariff_id\nWHERE o.direction_id = 1 AND f.status = 'paid_and_issued' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините memberships с tariffs, чтобы проверить direction_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM memberships AS f\nJOIN tariffs AS o ON o.id = f.tariff_id\nWHERE o.direction_id = 1 AND f.status = 'paid_and_issued' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 8: «Фитнес»",
      "href": "topic-09.html#practical-08"
    }
  },
  {
    "id": "053",
    "title": "Фитнес · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "08. Фитнес",
    "prompt": "Для участников из visitors, имеющих не менее двух записей со статусом 'paid_and_issued' в memberships, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE directions (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tariffs (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tariff_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    direction_id INTEGER NOT NULL REFERENCES directions(id) ON DELETE RESTRICT\n);\nCREATE TABLE visitors (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    club_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE memberships (\n    id INTEGER PRIMARY KEY,\n    tariff_id INTEGER NOT NULL REFERENCES tariffs(id) ON DELETE RESTRICT,\n    visitor_id INTEGER NOT NULL REFERENCES visitors(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    valid_days INTEGER NOT NULL CHECK(typeof(valid_days) = 'integer' AND valid_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'applied'\n        CHECK(status IN ('applied', 'paid_and_issued', 'canceled'))\n);",
    "data": "INSERT INTO directions VALUES\n    (1, 'Тренажёрный зал'),\n    (2, 'Бассейн'),\n    (3, 'Йога');\n\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES\n    (1, 'Утренний зал', 'O01', 50000, 1),\n    (2, 'Безлимит зал', 'O02', 50000, 1),\n    (3, 'Свободное плавание', 'O03', 100000, 2),\n    (4, 'Вечерний бассейн', 'O04', 100000, 2),\n    (5, 'Хатха-йога', 'O05', 150000, 3);\n\nINSERT INTO visitors VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO memberships\n    (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'paid_and_issued'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'paid_and_issued'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'paid_and_issued'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'paid_and_issued'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'applied'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM visitors AS u\nJOIN memberships AS f ON f.visitor_id = u.id\nWHERE f.status = 'paid_and_issued'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'paid_and_issued' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM visitors AS u\nJOIN memberships AS f ON f.visitor_id = u.id\nWHERE f.status = 'paid_and_issued'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 8: «Фитнес»",
      "href": "topic-09.html#practical-08"
    }
  },
  {
    "id": "054",
    "title": "Фитнес · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "08. Фитнес",
    "prompt": "Найдите участников из таблицы visitors, у которых нет ни одной записи в memberships (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE directions (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tariffs (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tariff_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    direction_id INTEGER NOT NULL REFERENCES directions(id) ON DELETE RESTRICT\n);\nCREATE TABLE visitors (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    club_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE memberships (\n    id INTEGER PRIMARY KEY,\n    tariff_id INTEGER NOT NULL REFERENCES tariffs(id) ON DELETE RESTRICT,\n    visitor_id INTEGER NOT NULL REFERENCES visitors(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    valid_days INTEGER NOT NULL CHECK(typeof(valid_days) = 'integer' AND valid_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'applied'\n        CHECK(status IN ('applied', 'paid_and_issued', 'canceled'))\n);",
    "data": "INSERT INTO directions VALUES\n    (1, 'Тренажёрный зал'),\n    (2, 'Бассейн'),\n    (3, 'Йога');\n\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES\n    (1, 'Утренний зал', 'O01', 50000, 1),\n    (2, 'Безлимит зал', 'O02', 50000, 1),\n    (3, 'Свободное плавание', 'O03', 100000, 2),\n    (4, 'Вечерний бассейн', 'O04', 100000, 2),\n    (5, 'Хатха-йога', 'O05', 150000, 3);\n\nINSERT INTO visitors VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO memberships\n    (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'paid_and_issued'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'paid_and_issued'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'paid_and_issued'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'paid_and_issued'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'applied'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM visitors AS u\nWHERE NOT EXISTS (SELECT 1 FROM memberships AS f WHERE f.visitor_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в memberships через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM visitors AS u\nWHERE NOT EXISTS (SELECT 1 FROM memberships AS f WHERE f.visitor_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 8: «Фитнес»",
      "href": "topic-09.html#practical-08"
    }
  },
  {
    "id": "055",
    "title": "Фитнес · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "08. Фитнес",
    "prompt": "Найдите записи в memberships со статусом 'paid_and_issued', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'paid_and_issued'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE directions (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tariffs (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tariff_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    direction_id INTEGER NOT NULL REFERENCES directions(id) ON DELETE RESTRICT\n);\nCREATE TABLE visitors (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    club_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE memberships (\n    id INTEGER PRIMARY KEY,\n    tariff_id INTEGER NOT NULL REFERENCES tariffs(id) ON DELETE RESTRICT,\n    visitor_id INTEGER NOT NULL REFERENCES visitors(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    valid_days INTEGER NOT NULL CHECK(typeof(valid_days) = 'integer' AND valid_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'applied'\n        CHECK(status IN ('applied', 'paid_and_issued', 'canceled'))\n);",
    "data": "INSERT INTO directions VALUES\n    (1, 'Тренажёрный зал'),\n    (2, 'Бассейн'),\n    (3, 'Йога');\n\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES\n    (1, 'Утренний зал', 'O01', 50000, 1),\n    (2, 'Безлимит зал', 'O02', 50000, 1),\n    (3, 'Свободное плавание', 'O03', 100000, 2),\n    (4, 'Вечерний бассейн', 'O04', 100000, 2),\n    (5, 'Хатха-йога', 'O05', 150000, 3);\n\nINSERT INTO visitors VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO memberships\n    (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'paid_and_issued'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'paid_and_issued'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'paid_and_issued'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'paid_and_issued'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'applied'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM memberships AS f\nWHERE f.status = 'paid_and_issued'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM memberships WHERE status = 'paid_and_issued')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'paid_and_issued'.",
      "skeleton": "SELECT id, total_kopecks\nFROM memberships\nWHERE status = 'paid_and_issued'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM memberships WHERE status = 'paid_and_issued');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'paid_and_issued'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 8: «Фитнес»",
      "href": "topic-09.html#practical-08"
    }
  },
  {
    "id": "056",
    "title": "Фитнес · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "08. Фитнес",
    "prompt": "Выполните одной транзакцией: добавьте в memberships запись с id = 7 (tariff_id = 4, visitor_id = 3, recorded_on = '2026-10-22', valid_days = 2, total_kopecks = 40000, начальный статус 'applied' по умолчанию), затем измените её статус на 'paid_and_issued' (проверив id = 7 AND status = 'applied') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE directions (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tariffs (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tariff_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    direction_id INTEGER NOT NULL REFERENCES directions(id) ON DELETE RESTRICT\n);\nCREATE TABLE visitors (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    club_card TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE memberships (\n    id INTEGER PRIMARY KEY,\n    tariff_id INTEGER NOT NULL REFERENCES tariffs(id) ON DELETE RESTRICT,\n    visitor_id INTEGER NOT NULL REFERENCES visitors(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    valid_days INTEGER NOT NULL CHECK(typeof(valid_days) = 'integer' AND valid_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'applied'\n        CHECK(status IN ('applied', 'paid_and_issued', 'canceled'))\n);",
    "data": "INSERT INTO directions VALUES\n    (1, 'Тренажёрный зал'),\n    (2, 'Бассейн'),\n    (3, 'Йога');\n\nINSERT INTO tariffs (id, name, tariff_code, base_price_kopecks, direction_id) VALUES\n    (1, 'Утренний зал', 'O01', 50000, 1),\n    (2, 'Безлимит зал', 'O02', 50000, 1),\n    (3, 'Свободное плавание', 'O03', 100000, 2),\n    (4, 'Вечерний бассейн', 'O04', 100000, 2),\n    (5, 'Хатха-йога', 'O05', 150000, 3);\n\nINSERT INTO visitors VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO memberships\n    (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'paid_and_issued'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'paid_and_issued'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'paid_and_issued'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'paid_and_issued'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'applied'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO memberships (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE memberships SET status = 'paid_and_issued' WHERE id = 7 AND status = 'applied';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO memberships (id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks) VALUES (...);\nUPDATE memberships SET status = 'paid_and_issued' WHERE id = 7 AND status = 'applied';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, tariff_id, visitor_id, recorded_on, valid_days, total_kopecks, status FROM memberships ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 8: «Фитнес»",
      "href": "topic-09.html#practical-08"
    }
  },
  {
    "id": "057",
    "title": "Туризм · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "09. Туризм",
    "prompt": "Создайте 4 таблицы базы «Туризм» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) countries (id, name UNIQUE);\n2) tours (id, name, tour_code (уникальный), person_price_kopecks (целое >= 0), countrie_id (FK на countries с ON DELETE RESTRICT));\n3) tourists (id, full_name, tourist_code UNIQUE, phone NULLABLE);\n4) applications (id, tour_id (FK), tourist_id (FK), recorded_on (TEXT), participants (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'submitted', CHECK в ('submitted', 'confirmed_and_paid', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE countries (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tours (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tour_code TEXT NOT NULL UNIQUE,\n    person_price_kopecks INTEGER NOT NULL CHECK(typeof(person_price_kopecks)='integer' AND person_price_kopecks >= 0),\n    countrie_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE RESTRICT\n);\nCREATE TABLE tourists (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    tourist_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE applications (\n    id INTEGER PRIMARY KEY,\n    tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE RESTRICT,\n    tourist_id INTEGER NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    participants INTEGER NOT NULL CHECK(typeof(participants) = 'integer' AND participants > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'submitted'\n        CHECK(status IN ('submitted', 'confirmed_and_paid', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (countries, tourists) к tours и таблице событий applications. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE countries (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE tours (... REFERENCES countries(id) ON DELETE RESTRICT);\nCREATE TABLE tourists (...);\nCREATE TABLE applications (... CHECK(status IN ('submitted', 'confirmed_and_paid', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "countries",
        "tours",
        "tourists",
        "applications"
      ],
      "probes": [
        {
          "sql": "INSERT INTO countries VALUES (1, 'Тест');\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO tourists VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO applications (id, tour_id, tourist_id, recorded_on, participants, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM applications WHERE id = 1;",
          "result": [
            [
              "submitted"
            ]
          ]
        },
        {
          "sql": "INSERT INTO countries VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO countries VALUES (1, 'Тест');\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO tourists VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO applications (id, tour_id, tourist_id, recorded_on, participants, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO countries VALUES (1, 'Тест');\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO tourists VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO applications (id, tour_id, tourist_id, recorded_on, participants, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO countries VALUES (1, 'Тест');\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO tourists VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO applications (id, tour_id, tourist_id, recorded_on, participants, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 9: «Туризм»",
      "href": "topic-09.html#practical-09"
    }
  },
  {
    "id": "058",
    "title": "Туризм · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "09. Туризм",
    "prompt": "Выведите список заявок из applications с названием/номером из tours и ФИО из tourists. Столбцы строго в порядке: id, object_name, full_name, recorded_on, participants, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE countries (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tours (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tour_code TEXT NOT NULL UNIQUE,\n    person_price_kopecks INTEGER NOT NULL CHECK(typeof(person_price_kopecks)='integer' AND person_price_kopecks >= 0),\n    countrie_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE RESTRICT\n);\nCREATE TABLE tourists (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    tourist_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE applications (\n    id INTEGER PRIMARY KEY,\n    tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE RESTRICT,\n    tourist_id INTEGER NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    participants INTEGER NOT NULL CHECK(typeof(participants) = 'integer' AND participants > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'submitted'\n        CHECK(status IN ('submitted', 'confirmed_and_paid', 'canceled'))\n);",
    "data": "INSERT INTO countries VALUES\n    (1, 'Турция'),\n    (2, 'Египет'),\n    (3, 'Грузия');\n\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES\n    (1, 'Анталья 7 ночей', 'O01', 50000, 1),\n    (2, 'Стамбул уикенд', 'O02', 50000, 1),\n    (3, 'Красное море', 'O03', 100000, 2),\n    (4, 'Каир и пирамиды', 'O04', 100000, 2),\n    (5, 'Тбилиси и горы', 'O05', 150000, 3);\n\nINSERT INTO tourists VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO applications\n    (id, tour_id, tourist_id, recorded_on, participants, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'confirmed_and_paid'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'confirmed_and_paid'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'confirmed_and_paid'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'confirmed_and_paid'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'submitted'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.participants, f.total_kopecks, f.status\nFROM applications AS f\nJOIN tours AS o ON o.id = f.tour_id\nJOIN tourists AS u ON u.id = f.tourist_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица applications ссылается сразу на tours (через tour_id) и tourists (через tourist_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.participants, f.total_kopecks, f.status\nFROM applications AS f\nJOIN tours AS o ON ...\nJOIN tourists AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 9: «Туризм»",
      "href": "topic-09.html#practical-09"
    }
  },
  {
    "id": "059",
    "title": "Туризм · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "09. Туризм",
    "prompt": "Найдите записи из applications выбранной группы (countrie_id = 1 в таблице tours) за октябрь 2026 года со статусом 'confirmed_and_paid' и total_kopecks > 0. Верните все столбцы таблицы applications (f.*).",
    "schema": "CREATE TABLE countries (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tours (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tour_code TEXT NOT NULL UNIQUE,\n    person_price_kopecks INTEGER NOT NULL CHECK(typeof(person_price_kopecks)='integer' AND person_price_kopecks >= 0),\n    countrie_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE RESTRICT\n);\nCREATE TABLE tourists (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    tourist_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE applications (\n    id INTEGER PRIMARY KEY,\n    tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE RESTRICT,\n    tourist_id INTEGER NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    participants INTEGER NOT NULL CHECK(typeof(participants) = 'integer' AND participants > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'submitted'\n        CHECK(status IN ('submitted', 'confirmed_and_paid', 'canceled'))\n);",
    "data": "INSERT INTO countries VALUES\n    (1, 'Турция'),\n    (2, 'Египет'),\n    (3, 'Грузия');\n\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES\n    (1, 'Анталья 7 ночей', 'O01', 50000, 1),\n    (2, 'Стамбул уикенд', 'O02', 50000, 1),\n    (3, 'Красное море', 'O03', 100000, 2),\n    (4, 'Каир и пирамиды', 'O04', 100000, 2),\n    (5, 'Тбилиси и горы', 'O05', 150000, 3);\n\nINSERT INTO tourists VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO applications\n    (id, tour_id, tourist_id, recorded_on, participants, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'confirmed_and_paid'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'confirmed_and_paid'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'confirmed_and_paid'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'confirmed_and_paid'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'submitted'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM applications AS f\nJOIN tours AS o ON o.id = f.tour_id\nWHERE o.countrie_id = 1 AND f.status = 'confirmed_and_paid' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините applications с tours, чтобы проверить countrie_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM applications AS f\nJOIN tours AS o ON o.id = f.tour_id\nWHERE o.countrie_id = 1 AND f.status = 'confirmed_and_paid' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 9: «Туризм»",
      "href": "topic-09.html#practical-09"
    }
  },
  {
    "id": "060",
    "title": "Туризм · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "09. Туризм",
    "prompt": "Для участников из tourists, имеющих не менее двух записей со статусом 'confirmed_and_paid' в applications, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE countries (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tours (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tour_code TEXT NOT NULL UNIQUE,\n    person_price_kopecks INTEGER NOT NULL CHECK(typeof(person_price_kopecks)='integer' AND person_price_kopecks >= 0),\n    countrie_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE RESTRICT\n);\nCREATE TABLE tourists (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    tourist_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE applications (\n    id INTEGER PRIMARY KEY,\n    tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE RESTRICT,\n    tourist_id INTEGER NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    participants INTEGER NOT NULL CHECK(typeof(participants) = 'integer' AND participants > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'submitted'\n        CHECK(status IN ('submitted', 'confirmed_and_paid', 'canceled'))\n);",
    "data": "INSERT INTO countries VALUES\n    (1, 'Турция'),\n    (2, 'Египет'),\n    (3, 'Грузия');\n\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES\n    (1, 'Анталья 7 ночей', 'O01', 50000, 1),\n    (2, 'Стамбул уикенд', 'O02', 50000, 1),\n    (3, 'Красное море', 'O03', 100000, 2),\n    (4, 'Каир и пирамиды', 'O04', 100000, 2),\n    (5, 'Тбилиси и горы', 'O05', 150000, 3);\n\nINSERT INTO tourists VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO applications\n    (id, tour_id, tourist_id, recorded_on, participants, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'confirmed_and_paid'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'confirmed_and_paid'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'confirmed_and_paid'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'confirmed_and_paid'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'submitted'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM tourists AS u\nJOIN applications AS f ON f.tourist_id = u.id\nWHERE f.status = 'confirmed_and_paid'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'confirmed_and_paid' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM tourists AS u\nJOIN applications AS f ON f.tourist_id = u.id\nWHERE f.status = 'confirmed_and_paid'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 9: «Туризм»",
      "href": "topic-09.html#practical-09"
    }
  },
  {
    "id": "061",
    "title": "Туризм · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "09. Туризм",
    "prompt": "Найдите участников из таблицы tourists, у которых нет ни одной записи в applications (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE countries (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tours (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tour_code TEXT NOT NULL UNIQUE,\n    person_price_kopecks INTEGER NOT NULL CHECK(typeof(person_price_kopecks)='integer' AND person_price_kopecks >= 0),\n    countrie_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE RESTRICT\n);\nCREATE TABLE tourists (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    tourist_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE applications (\n    id INTEGER PRIMARY KEY,\n    tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE RESTRICT,\n    tourist_id INTEGER NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    participants INTEGER NOT NULL CHECK(typeof(participants) = 'integer' AND participants > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'submitted'\n        CHECK(status IN ('submitted', 'confirmed_and_paid', 'canceled'))\n);",
    "data": "INSERT INTO countries VALUES\n    (1, 'Турция'),\n    (2, 'Египет'),\n    (3, 'Грузия');\n\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES\n    (1, 'Анталья 7 ночей', 'O01', 50000, 1),\n    (2, 'Стамбул уикенд', 'O02', 50000, 1),\n    (3, 'Красное море', 'O03', 100000, 2),\n    (4, 'Каир и пирамиды', 'O04', 100000, 2),\n    (5, 'Тбилиси и горы', 'O05', 150000, 3);\n\nINSERT INTO tourists VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO applications\n    (id, tour_id, tourist_id, recorded_on, participants, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'confirmed_and_paid'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'confirmed_and_paid'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'confirmed_and_paid'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'confirmed_and_paid'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'submitted'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM tourists AS u\nWHERE NOT EXISTS (SELECT 1 FROM applications AS f WHERE f.tourist_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в applications через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM tourists AS u\nWHERE NOT EXISTS (SELECT 1 FROM applications AS f WHERE f.tourist_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 9: «Туризм»",
      "href": "topic-09.html#practical-09"
    }
  },
  {
    "id": "062",
    "title": "Туризм · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "09. Туризм",
    "prompt": "Найдите записи в applications со статусом 'confirmed_and_paid', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'confirmed_and_paid'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE countries (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tours (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tour_code TEXT NOT NULL UNIQUE,\n    person_price_kopecks INTEGER NOT NULL CHECK(typeof(person_price_kopecks)='integer' AND person_price_kopecks >= 0),\n    countrie_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE RESTRICT\n);\nCREATE TABLE tourists (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    tourist_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE applications (\n    id INTEGER PRIMARY KEY,\n    tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE RESTRICT,\n    tourist_id INTEGER NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    participants INTEGER NOT NULL CHECK(typeof(participants) = 'integer' AND participants > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'submitted'\n        CHECK(status IN ('submitted', 'confirmed_and_paid', 'canceled'))\n);",
    "data": "INSERT INTO countries VALUES\n    (1, 'Турция'),\n    (2, 'Египет'),\n    (3, 'Грузия');\n\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES\n    (1, 'Анталья 7 ночей', 'O01', 50000, 1),\n    (2, 'Стамбул уикенд', 'O02', 50000, 1),\n    (3, 'Красное море', 'O03', 100000, 2),\n    (4, 'Каир и пирамиды', 'O04', 100000, 2),\n    (5, 'Тбилиси и горы', 'O05', 150000, 3);\n\nINSERT INTO tourists VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO applications\n    (id, tour_id, tourist_id, recorded_on, participants, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'confirmed_and_paid'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'confirmed_and_paid'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'confirmed_and_paid'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'confirmed_and_paid'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'submitted'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM applications AS f\nWHERE f.status = 'confirmed_and_paid'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM applications WHERE status = 'confirmed_and_paid')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'confirmed_and_paid'.",
      "skeleton": "SELECT id, total_kopecks\nFROM applications\nWHERE status = 'confirmed_and_paid'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM applications WHERE status = 'confirmed_and_paid');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'confirmed_and_paid'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 9: «Туризм»",
      "href": "topic-09.html#practical-09"
    }
  },
  {
    "id": "063",
    "title": "Туризм · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "09. Туризм",
    "prompt": "Выполните одной транзакцией: добавьте в applications запись с id = 7 (tour_id = 4, tourist_id = 3, recorded_on = '2026-10-22', participants = 2, total_kopecks = 40000, начальный статус 'submitted' по умолчанию), затем измените её статус на 'confirmed_and_paid' (проверив id = 7 AND status = 'submitted') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE countries (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tours (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    tour_code TEXT NOT NULL UNIQUE,\n    person_price_kopecks INTEGER NOT NULL CHECK(typeof(person_price_kopecks)='integer' AND person_price_kopecks >= 0),\n    countrie_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE RESTRICT\n);\nCREATE TABLE tourists (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    tourist_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE applications (\n    id INTEGER PRIMARY KEY,\n    tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE RESTRICT,\n    tourist_id INTEGER NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    participants INTEGER NOT NULL CHECK(typeof(participants) = 'integer' AND participants > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'submitted'\n        CHECK(status IN ('submitted', 'confirmed_and_paid', 'canceled'))\n);",
    "data": "INSERT INTO countries VALUES\n    (1, 'Турция'),\n    (2, 'Египет'),\n    (3, 'Грузия');\n\nINSERT INTO tours (id, name, tour_code, person_price_kopecks, countrie_id) VALUES\n    (1, 'Анталья 7 ночей', 'O01', 50000, 1),\n    (2, 'Стамбул уикенд', 'O02', 50000, 1),\n    (3, 'Красное море', 'O03', 100000, 2),\n    (4, 'Каир и пирамиды', 'O04', 100000, 2),\n    (5, 'Тбилиси и горы', 'O05', 150000, 3);\n\nINSERT INTO tourists VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO applications\n    (id, tour_id, tourist_id, recorded_on, participants, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'confirmed_and_paid'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'confirmed_and_paid'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'confirmed_and_paid'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'confirmed_and_paid'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'submitted'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO applications (id, tour_id, tourist_id, recorded_on, participants, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE applications SET status = 'confirmed_and_paid' WHERE id = 7 AND status = 'submitted';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO applications (id, tour_id, tourist_id, recorded_on, participants, total_kopecks) VALUES (...);\nUPDATE applications SET status = 'confirmed_and_paid' WHERE id = 7 AND status = 'submitted';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, tour_id, tourist_id, recorded_on, participants, total_kopecks, status FROM applications ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 9: «Туризм»",
      "href": "topic-09.html#practical-09"
    }
  },
  {
    "id": "064",
    "title": "Ветеринарная клиника · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "10. Ветеринарная клиника",
    "prompt": "Создайте 4 таблицы базы «Ветеринарная клиника» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) species (id, name UNIQUE);\n2) animals (id, name, vet_card (уникальный), birth_year (целое >= 0), species_id (FK на species с ON DELETE RESTRICT));\n3) vets (id, full_name, staff_number UNIQUE, phone NULLABLE);\n4) appointments (id, animal_id (FK), vet_id (FK), recorded_on (TEXT), duration_minutes (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'performed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE species (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE animals (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    vet_card TEXT NOT NULL UNIQUE,\n    birth_year INTEGER NOT NULL CHECK(typeof(birth_year)='integer' AND birth_year >= 0),\n    species_id INTEGER NOT NULL REFERENCES species(id) ON DELETE RESTRICT\n);\nCREATE TABLE vets (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,\n    vet_id INTEGER NOT NULL REFERENCES vets(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (species, vets) к animals и таблице событий appointments. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE species (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE animals (... REFERENCES species(id) ON DELETE RESTRICT);\nCREATE TABLE vets (...);\nCREATE TABLE appointments (... CHECK(status IN ('planned', 'performed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "species",
        "animals",
        "vets",
        "appointments"
      ],
      "probes": [
        {
          "sql": "INSERT INTO species VALUES (1, 'Тест');\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES (1, 'Объект А', 'O01', 2021, 1);\nINSERT INTO vets VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO appointments (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM appointments WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO species VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO species VALUES (1, 'Тест');\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES (1, 'Объект А', 'O01', 2021, 1);\nINSERT INTO vets VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO appointments (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO species VALUES (1, 'Тест');\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES (1, 'Объект А', 'O01', 2021, 1);\nINSERT INTO vets VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO appointments (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO species VALUES (1, 'Тест');\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES (1, 'Объект А', 'O01', 2021, 1);\nINSERT INTO vets VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO appointments (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 10: «Ветеринарная клиника»",
      "href": "topic-09.html#practical-10"
    }
  },
  {
    "id": "065",
    "title": "Ветеринарная клиника · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "10. Ветеринарная клиника",
    "prompt": "Выведите список посещений из appointments с названием/номером из animals и ФИО из vets. Столбцы строго в порядке: id, object_name, full_name, recorded_on, duration_minutes, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE species (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE animals (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    vet_card TEXT NOT NULL UNIQUE,\n    birth_year INTEGER NOT NULL CHECK(typeof(birth_year)='integer' AND birth_year >= 0),\n    species_id INTEGER NOT NULL REFERENCES species(id) ON DELETE RESTRICT\n);\nCREATE TABLE vets (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,\n    vet_id INTEGER NOT NULL REFERENCES vets(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO species VALUES\n    (1, 'Кошки'),\n    (2, 'Собаки'),\n    (3, 'Птицы');\n\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES\n    (1, 'Барсик', 'O01', 2020, 1),\n    (2, 'Мурка', 'O02', 2021, 1),\n    (3, 'Рекс', 'O03', 2022, 2),\n    (4, 'Бим', 'O04', 2023, 2),\n    (5, 'Кеша', 'O05', 2024, 3);\n\nINSERT INTO vets VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.duration_minutes, f.total_kopecks, f.status\nFROM appointments AS f\nJOIN animals AS o ON o.id = f.animal_id\nJOIN vets AS u ON u.id = f.vet_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица appointments ссылается сразу на animals (через animal_id) и vets (через vet_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.duration_minutes, f.total_kopecks, f.status\nFROM appointments AS f\nJOIN animals AS o ON ...\nJOIN vets AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 10: «Ветеринарная клиника»",
      "href": "topic-09.html#practical-10"
    }
  },
  {
    "id": "066",
    "title": "Ветеринарная клиника · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "10. Ветеринарная клиника",
    "prompt": "Найдите записи из appointments выбранной группы (species_id = 1 в таблице animals) за октябрь 2026 года со статусом 'performed' и total_kopecks > 0. Верните все столбцы таблицы appointments (f.*).",
    "schema": "CREATE TABLE species (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE animals (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    vet_card TEXT NOT NULL UNIQUE,\n    birth_year INTEGER NOT NULL CHECK(typeof(birth_year)='integer' AND birth_year >= 0),\n    species_id INTEGER NOT NULL REFERENCES species(id) ON DELETE RESTRICT\n);\nCREATE TABLE vets (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,\n    vet_id INTEGER NOT NULL REFERENCES vets(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO species VALUES\n    (1, 'Кошки'),\n    (2, 'Собаки'),\n    (3, 'Птицы');\n\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES\n    (1, 'Барсик', 'O01', 2020, 1),\n    (2, 'Мурка', 'O02', 2021, 1),\n    (3, 'Рекс', 'O03', 2022, 2),\n    (4, 'Бим', 'O04', 2023, 2),\n    (5, 'Кеша', 'O05', 2024, 3);\n\nINSERT INTO vets VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM appointments AS f\nJOIN animals AS o ON o.id = f.animal_id\nWHERE o.species_id = 1 AND f.status = 'performed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините appointments с animals, чтобы проверить species_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM appointments AS f\nJOIN animals AS o ON o.id = f.animal_id\nWHERE o.species_id = 1 AND f.status = 'performed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 10: «Ветеринарная клиника»",
      "href": "topic-09.html#practical-10"
    }
  },
  {
    "id": "067",
    "title": "Ветеринарная клиника · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "10. Ветеринарная клиника",
    "prompt": "Для участников из vets, имеющих не менее двух записей со статусом 'performed' в appointments, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE species (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE animals (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    vet_card TEXT NOT NULL UNIQUE,\n    birth_year INTEGER NOT NULL CHECK(typeof(birth_year)='integer' AND birth_year >= 0),\n    species_id INTEGER NOT NULL REFERENCES species(id) ON DELETE RESTRICT\n);\nCREATE TABLE vets (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,\n    vet_id INTEGER NOT NULL REFERENCES vets(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO species VALUES\n    (1, 'Кошки'),\n    (2, 'Собаки'),\n    (3, 'Птицы');\n\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES\n    (1, 'Барсик', 'O01', 2020, 1),\n    (2, 'Мурка', 'O02', 2021, 1),\n    (3, 'Рекс', 'O03', 2022, 2),\n    (4, 'Бим', 'O04', 2023, 2),\n    (5, 'Кеша', 'O05', 2024, 3);\n\nINSERT INTO vets VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM vets AS u\nJOIN appointments AS f ON f.vet_id = u.id\nWHERE f.status = 'performed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'performed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM vets AS u\nJOIN appointments AS f ON f.vet_id = u.id\nWHERE f.status = 'performed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 10: «Ветеринарная клиника»",
      "href": "topic-09.html#practical-10"
    }
  },
  {
    "id": "068",
    "title": "Ветеринарная клиника · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "10. Ветеринарная клиника",
    "prompt": "Найдите участников из таблицы vets, у которых нет ни одной записи в appointments (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE species (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE animals (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    vet_card TEXT NOT NULL UNIQUE,\n    birth_year INTEGER NOT NULL CHECK(typeof(birth_year)='integer' AND birth_year >= 0),\n    species_id INTEGER NOT NULL REFERENCES species(id) ON DELETE RESTRICT\n);\nCREATE TABLE vets (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,\n    vet_id INTEGER NOT NULL REFERENCES vets(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO species VALUES\n    (1, 'Кошки'),\n    (2, 'Собаки'),\n    (3, 'Птицы');\n\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES\n    (1, 'Барсик', 'O01', 2020, 1),\n    (2, 'Мурка', 'O02', 2021, 1),\n    (3, 'Рекс', 'O03', 2022, 2),\n    (4, 'Бим', 'O04', 2023, 2),\n    (5, 'Кеша', 'O05', 2024, 3);\n\nINSERT INTO vets VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM vets AS u\nWHERE NOT EXISTS (SELECT 1 FROM appointments AS f WHERE f.vet_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в appointments через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM vets AS u\nWHERE NOT EXISTS (SELECT 1 FROM appointments AS f WHERE f.vet_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 10: «Ветеринарная клиника»",
      "href": "topic-09.html#practical-10"
    }
  },
  {
    "id": "069",
    "title": "Ветеринарная клиника · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "10. Ветеринарная клиника",
    "prompt": "Найдите записи в appointments со статусом 'performed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'performed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE species (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE animals (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    vet_card TEXT NOT NULL UNIQUE,\n    birth_year INTEGER NOT NULL CHECK(typeof(birth_year)='integer' AND birth_year >= 0),\n    species_id INTEGER NOT NULL REFERENCES species(id) ON DELETE RESTRICT\n);\nCREATE TABLE vets (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,\n    vet_id INTEGER NOT NULL REFERENCES vets(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO species VALUES\n    (1, 'Кошки'),\n    (2, 'Собаки'),\n    (3, 'Птицы');\n\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES\n    (1, 'Барсик', 'O01', 2020, 1),\n    (2, 'Мурка', 'O02', 2021, 1),\n    (3, 'Рекс', 'O03', 2022, 2),\n    (4, 'Бим', 'O04', 2023, 2),\n    (5, 'Кеша', 'O05', 2024, 3);\n\nINSERT INTO vets VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM appointments AS f\nWHERE f.status = 'performed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM appointments WHERE status = 'performed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'performed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM appointments\nWHERE status = 'performed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM appointments WHERE status = 'performed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'performed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 10: «Ветеринарная клиника»",
      "href": "topic-09.html#practical-10"
    }
  },
  {
    "id": "070",
    "title": "Ветеринарная клиника · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "10. Ветеринарная клиника",
    "prompt": "Выполните одной транзакцией: добавьте в appointments запись с id = 7 (animal_id = 4, vet_id = 3, recorded_on = '2026-10-22', duration_minutes = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'performed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE species (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE animals (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    vet_card TEXT NOT NULL UNIQUE,\n    birth_year INTEGER NOT NULL CHECK(typeof(birth_year)='integer' AND birth_year >= 0),\n    species_id INTEGER NOT NULL REFERENCES species(id) ON DELETE RESTRICT\n);\nCREATE TABLE vets (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,\n    vet_id INTEGER NOT NULL REFERENCES vets(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'performed', 'canceled'))\n);",
    "data": "INSERT INTO species VALUES\n    (1, 'Кошки'),\n    (2, 'Собаки'),\n    (3, 'Птицы');\n\nINSERT INTO animals (id, name, vet_card, birth_year, species_id) VALUES\n    (1, 'Барсик', 'O01', 2020, 1),\n    (2, 'Мурка', 'O02', 2021, 1),\n    (3, 'Рекс', 'O03', 2022, 2),\n    (4, 'Бим', 'O04', 2023, 2),\n    (5, 'Кеша', 'O05', 2024, 3);\n\nINSERT INTO vets VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'performed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'performed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'performed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'performed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO appointments (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE appointments SET status = 'performed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO appointments (id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks) VALUES (...);\nUPDATE appointments SET status = 'performed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, animal_id, vet_id, recorded_on, duration_minutes, total_kopecks, status FROM appointments ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 10: «Ветеринарная клиника»",
      "href": "topic-09.html#practical-10"
    }
  },
  {
    "id": "071",
    "title": "Прокат · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "11. Прокат",
    "prompt": "Создайте 4 таблицы базы «Прокат» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) equipment_types (id, name UNIQUE);\n2) equipment (id, name, inventory_number (уникальный), daily_price_kopecks (целое >= 0), equipment_type_id (FK на equipment_types с ON DELETE RESTRICT));\n3) clients (id, full_name, client_code UNIQUE, phone NULLABLE);\n4) rentals (id, equipment_id (FK), client_id (FK), started_on (TEXT), rental_days (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'completed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE equipment_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE equipment (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    equipment_type_id INTEGER NOT NULL REFERENCES equipment_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE rentals (\n    id INTEGER PRIMARY KEY,\n    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    started_on TEXT NOT NULL,\n    rental_days INTEGER NOT NULL CHECK(typeof(rental_days) = 'integer' AND rental_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (equipment_types, clients) к equipment и таблице событий rentals. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE equipment_types (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE equipment (... REFERENCES equipment_types(id) ON DELETE RESTRICT);\nCREATE TABLE clients (...);\nCREATE TABLE rentals (... CHECK(status IN ('planned', 'completed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "equipment_types",
        "equipment",
        "clients",
        "rentals"
      ],
      "probes": [
        {
          "sql": "INSERT INTO equipment_types VALUES (1, 'Тест');\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO rentals (id, equipment_id, client_id, started_on, rental_days, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM rentals WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO equipment_types VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO equipment_types VALUES (1, 'Тест');\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO rentals (id, equipment_id, client_id, started_on, rental_days, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO equipment_types VALUES (1, 'Тест');\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO rentals (id, equipment_id, client_id, started_on, rental_days, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO equipment_types VALUES (1, 'Тест');\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO rentals (id, equipment_id, client_id, started_on, rental_days, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 11: «Прокат»",
      "href": "topic-09.html#practical-11"
    }
  },
  {
    "id": "072",
    "title": "Прокат · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "11. Прокат",
    "prompt": "Выведите список операций из rentals с названием/номером из equipment и ФИО из clients. Столбцы строго в порядке: id, object_name, full_name, started_on, rental_days, total_kopecks, status. Отсортируйте по started_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE equipment_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE equipment (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    equipment_type_id INTEGER NOT NULL REFERENCES equipment_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE rentals (\n    id INTEGER PRIMARY KEY,\n    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    started_on TEXT NOT NULL,\n    rental_days INTEGER NOT NULL CHECK(typeof(rental_days) = 'integer' AND rental_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO equipment_types VALUES\n    (1, 'Инструменты'),\n    (2, 'Туризм'),\n    (3, 'Спорт');\n\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES\n    (1, 'Перфоратор', 'O01', 50000, 1),\n    (2, 'Шуруповёрт', 'O02', 50000, 1),\n    (3, 'Палатка 4-местная', 'O03', 100000, 2),\n    (4, 'Спальный мешок', 'O04', 100000, 2),\n    (5, 'Велосипед', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO rentals\n    (id, equipment_id, client_id, started_on, rental_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.started_on, f.rental_days, f.total_kopecks, f.status\nFROM rentals AS f\nJOIN equipment AS o ON o.id = f.equipment_id\nJOIN clients AS u ON u.id = f.client_id\nORDER BY f.started_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица rentals ссылается сразу на equipment (через equipment_id) и clients (через client_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.started_on, f.rental_days, f.total_kopecks, f.status\nFROM rentals AS f\nJOIN equipment AS o ON ...\nJOIN clients AS u ON ...\nORDER BY f.started_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 11: «Прокат»",
      "href": "topic-09.html#practical-11"
    }
  },
  {
    "id": "073",
    "title": "Прокат · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "11. Прокат",
    "prompt": "Найдите записи из rentals выбранной группы (equipment_type_id = 1 в таблице equipment) за октябрь 2026 года со статусом 'completed' и total_kopecks > 0. Верните все столбцы таблицы rentals (f.*).",
    "schema": "CREATE TABLE equipment_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE equipment (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    equipment_type_id INTEGER NOT NULL REFERENCES equipment_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE rentals (\n    id INTEGER PRIMARY KEY,\n    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    started_on TEXT NOT NULL,\n    rental_days INTEGER NOT NULL CHECK(typeof(rental_days) = 'integer' AND rental_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO equipment_types VALUES\n    (1, 'Инструменты'),\n    (2, 'Туризм'),\n    (3, 'Спорт');\n\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES\n    (1, 'Перфоратор', 'O01', 50000, 1),\n    (2, 'Шуруповёрт', 'O02', 50000, 1),\n    (3, 'Палатка 4-местная', 'O03', 100000, 2),\n    (4, 'Спальный мешок', 'O04', 100000, 2),\n    (5, 'Велосипед', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO rentals\n    (id, equipment_id, client_id, started_on, rental_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM rentals AS f\nJOIN equipment AS o ON o.id = f.equipment_id\nWHERE o.equipment_type_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.started_on >= '2026-10-01' AND f.started_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините rentals с equipment, чтобы проверить equipment_type_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM rentals AS f\nJOIN equipment AS o ON o.id = f.equipment_id\nWHERE o.equipment_type_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.started_on >= '2026-10-01' AND f.started_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 11: «Прокат»",
      "href": "topic-09.html#practical-11"
    }
  },
  {
    "id": "074",
    "title": "Прокат · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "11. Прокат",
    "prompt": "Для участников из clients, имеющих не менее двух записей со статусом 'completed' в rentals, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE equipment_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE equipment (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    equipment_type_id INTEGER NOT NULL REFERENCES equipment_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE rentals (\n    id INTEGER PRIMARY KEY,\n    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    started_on TEXT NOT NULL,\n    rental_days INTEGER NOT NULL CHECK(typeof(rental_days) = 'integer' AND rental_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO equipment_types VALUES\n    (1, 'Инструменты'),\n    (2, 'Туризм'),\n    (3, 'Спорт');\n\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES\n    (1, 'Перфоратор', 'O01', 50000, 1),\n    (2, 'Шуруповёрт', 'O02', 50000, 1),\n    (3, 'Палатка 4-местная', 'O03', 100000, 2),\n    (4, 'Спальный мешок', 'O04', 100000, 2),\n    (5, 'Велосипед', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO rentals\n    (id, equipment_id, client_id, started_on, rental_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN rentals AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'completed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN rentals AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 11: «Прокат»",
      "href": "topic-09.html#practical-11"
    }
  },
  {
    "id": "075",
    "title": "Прокат · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "11. Прокат",
    "prompt": "Найдите участников из таблицы clients, у которых нет ни одной записи в rentals (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE equipment_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE equipment (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    equipment_type_id INTEGER NOT NULL REFERENCES equipment_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE rentals (\n    id INTEGER PRIMARY KEY,\n    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    started_on TEXT NOT NULL,\n    rental_days INTEGER NOT NULL CHECK(typeof(rental_days) = 'integer' AND rental_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO equipment_types VALUES\n    (1, 'Инструменты'),\n    (2, 'Туризм'),\n    (3, 'Спорт');\n\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES\n    (1, 'Перфоратор', 'O01', 50000, 1),\n    (2, 'Шуруповёрт', 'O02', 50000, 1),\n    (3, 'Палатка 4-местная', 'O03', 100000, 2),\n    (4, 'Спальный мешок', 'O04', 100000, 2),\n    (5, 'Велосипед', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO rentals\n    (id, equipment_id, client_id, started_on, rental_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM rentals AS f WHERE f.client_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в rentals через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM rentals AS f WHERE f.client_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 11: «Прокат»",
      "href": "topic-09.html#practical-11"
    }
  },
  {
    "id": "076",
    "title": "Прокат · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "11. Прокат",
    "prompt": "Найдите записи в rentals со статусом 'completed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'completed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE equipment_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE equipment (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    equipment_type_id INTEGER NOT NULL REFERENCES equipment_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE rentals (\n    id INTEGER PRIMARY KEY,\n    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    started_on TEXT NOT NULL,\n    rental_days INTEGER NOT NULL CHECK(typeof(rental_days) = 'integer' AND rental_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO equipment_types VALUES\n    (1, 'Инструменты'),\n    (2, 'Туризм'),\n    (3, 'Спорт');\n\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES\n    (1, 'Перфоратор', 'O01', 50000, 1),\n    (2, 'Шуруповёрт', 'O02', 50000, 1),\n    (3, 'Палатка 4-местная', 'O03', 100000, 2),\n    (4, 'Спальный мешок', 'O04', 100000, 2),\n    (5, 'Велосипед', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO rentals\n    (id, equipment_id, client_id, started_on, rental_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM rentals AS f\nWHERE f.status = 'completed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM rentals WHERE status = 'completed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'completed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM rentals\nWHERE status = 'completed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM rentals WHERE status = 'completed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'completed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 11: «Прокат»",
      "href": "topic-09.html#practical-11"
    }
  },
  {
    "id": "077",
    "title": "Прокат · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "11. Прокат",
    "prompt": "Выполните одной транзакцией: добавьте в rentals запись с id = 7 (equipment_id = 4, client_id = 3, started_on = '2026-10-22', rental_days = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'completed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE equipment_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE equipment (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    daily_price_kopecks INTEGER NOT NULL CHECK(typeof(daily_price_kopecks)='integer' AND daily_price_kopecks >= 0),\n    equipment_type_id INTEGER NOT NULL REFERENCES equipment_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE rentals (\n    id INTEGER PRIMARY KEY,\n    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    started_on TEXT NOT NULL,\n    rental_days INTEGER NOT NULL CHECK(typeof(rental_days) = 'integer' AND rental_days > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO equipment_types VALUES\n    (1, 'Инструменты'),\n    (2, 'Туризм'),\n    (3, 'Спорт');\n\nINSERT INTO equipment (id, name, inventory_number, daily_price_kopecks, equipment_type_id) VALUES\n    (1, 'Перфоратор', 'O01', 50000, 1),\n    (2, 'Шуруповёрт', 'O02', 50000, 1),\n    (3, 'Палатка 4-местная', 'O03', 100000, 2),\n    (4, 'Спальный мешок', 'O04', 100000, 2),\n    (5, 'Велосипед', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO rentals\n    (id, equipment_id, client_id, started_on, rental_days, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO rentals (id, equipment_id, client_id, started_on, rental_days, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE rentals SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO rentals (id, equipment_id, client_id, started_on, rental_days, total_kopecks) VALUES (...);\nUPDATE rentals SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, equipment_id, client_id, started_on, rental_days, total_kopecks, status FROM rentals ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 11: «Прокат»",
      "href": "topic-09.html#practical-11"
    }
  },
  {
    "id": "078",
    "title": "Салон красоты · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "12. Салон красоты",
    "prompt": "Создайте 4 таблицы базы «Салон красоты» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) service_categories (id, name UNIQUE);\n2) services (id, name, service_code (уникальный), base_price_kopecks (целое >= 0), category_id (FK на service_categories с ON DELETE RESTRICT));\n3) clients (id, full_name, client_code UNIQUE, phone NULLABLE);\n4) appointments (id, service_id (FK), client_id (FK), recorded_on (TEXT), duration_minutes (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'completed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (service_categories, clients) к services и таблице событий appointments. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE service_categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE services (... REFERENCES service_categories(id) ON DELETE RESTRICT);\nCREATE TABLE clients (...);\nCREATE TABLE appointments (... CHECK(status IN ('planned', 'completed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "service_categories",
        "services",
        "clients",
        "appointments"
      ],
      "probes": [
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест');\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO appointments (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM appointments WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест');\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO appointments (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест');\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO appointments (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO service_categories VALUES (1, 'Тест');\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO appointments (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 12: «Салон красоты»",
      "href": "topic-09.html#practical-12"
    }
  },
  {
    "id": "079",
    "title": "Салон красоты · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "12. Салон красоты",
    "prompt": "Выведите список записей из appointments с названием/номером из services и ФИО из clients. Столбцы строго в порядке: id, object_name, full_name, recorded_on, duration_minutes, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Парикмахерские'),\n    (2, 'Маникюр'),\n    (3, 'Косметология');\n\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES\n    (1, 'Мужская стрижка', 'O01', 50000, 1),\n    (2, 'Укладка волос', 'O02', 50000, 1),\n    (3, 'Аппаратный маникюр', 'O03', 100000, 2),\n    (4, 'Покрытие гель-лак', 'O04', 100000, 2),\n    (5, 'Чистка лица', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.duration_minutes, f.total_kopecks, f.status\nFROM appointments AS f\nJOIN services AS o ON o.id = f.service_id\nJOIN clients AS u ON u.id = f.client_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица appointments ссылается сразу на services (через service_id) и clients (через client_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.duration_minutes, f.total_kopecks, f.status\nFROM appointments AS f\nJOIN services AS o ON ...\nJOIN clients AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 12: «Салон красоты»",
      "href": "topic-09.html#practical-12"
    }
  },
  {
    "id": "080",
    "title": "Салон красоты · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "12. Салон красоты",
    "prompt": "Найдите записи из appointments выбранной группы (category_id = 1 в таблице services) за октябрь 2026 года со статусом 'completed' и total_kopecks > 0. Верните все столбцы таблицы appointments (f.*).",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Парикмахерские'),\n    (2, 'Маникюр'),\n    (3, 'Косметология');\n\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES\n    (1, 'Мужская стрижка', 'O01', 50000, 1),\n    (2, 'Укладка волос', 'O02', 50000, 1),\n    (3, 'Аппаратный маникюр', 'O03', 100000, 2),\n    (4, 'Покрытие гель-лак', 'O04', 100000, 2),\n    (5, 'Чистка лица', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM appointments AS f\nJOIN services AS o ON o.id = f.service_id\nWHERE o.category_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините appointments с services, чтобы проверить category_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM appointments AS f\nJOIN services AS o ON o.id = f.service_id\nWHERE o.category_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 12: «Салон красоты»",
      "href": "topic-09.html#practical-12"
    }
  },
  {
    "id": "081",
    "title": "Салон красоты · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "12. Салон красоты",
    "prompt": "Для участников из clients, имеющих не менее двух записей со статусом 'completed' в appointments, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Парикмахерские'),\n    (2, 'Маникюр'),\n    (3, 'Косметология');\n\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES\n    (1, 'Мужская стрижка', 'O01', 50000, 1),\n    (2, 'Укладка волос', 'O02', 50000, 1),\n    (3, 'Аппаратный маникюр', 'O03', 100000, 2),\n    (4, 'Покрытие гель-лак', 'O04', 100000, 2),\n    (5, 'Чистка лица', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN appointments AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'completed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN appointments AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 12: «Салон красоты»",
      "href": "topic-09.html#practical-12"
    }
  },
  {
    "id": "082",
    "title": "Салон красоты · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "12. Салон красоты",
    "prompt": "Найдите участников из таблицы clients, у которых нет ни одной записи в appointments (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Парикмахерские'),\n    (2, 'Маникюр'),\n    (3, 'Косметология');\n\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES\n    (1, 'Мужская стрижка', 'O01', 50000, 1),\n    (2, 'Укладка волос', 'O02', 50000, 1),\n    (3, 'Аппаратный маникюр', 'O03', 100000, 2),\n    (4, 'Покрытие гель-лак', 'O04', 100000, 2),\n    (5, 'Чистка лица', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM appointments AS f WHERE f.client_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в appointments через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM appointments AS f WHERE f.client_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 12: «Салон красоты»",
      "href": "topic-09.html#practical-12"
    }
  },
  {
    "id": "083",
    "title": "Салон красоты · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "12. Салон красоты",
    "prompt": "Найдите записи в appointments со статусом 'completed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'completed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Парикмахерские'),\n    (2, 'Маникюр'),\n    (3, 'Косметология');\n\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES\n    (1, 'Мужская стрижка', 'O01', 50000, 1),\n    (2, 'Укладка волос', 'O02', 50000, 1),\n    (3, 'Аппаратный маникюр', 'O03', 100000, 2),\n    (4, 'Покрытие гель-лак', 'O04', 100000, 2),\n    (5, 'Чистка лица', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM appointments AS f\nWHERE f.status = 'completed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM appointments WHERE status = 'completed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'completed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM appointments\nWHERE status = 'completed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM appointments WHERE status = 'completed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'completed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 12: «Салон красоты»",
      "href": "topic-09.html#practical-12"
    }
  },
  {
    "id": "084",
    "title": "Салон красоты · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "12. Салон красоты",
    "prompt": "Выполните одной транзакцией: добавьте в appointments запись с id = 7 (service_id = 4, client_id = 3, recorded_on = '2026-10-22', duration_minutes = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'completed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE service_categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE services (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    service_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE appointments (\n    id INTEGER PRIMARY KEY,\n    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes) = 'integer' AND duration_minutes > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO service_categories VALUES\n    (1, 'Парикмахерские'),\n    (2, 'Маникюр'),\n    (3, 'Косметология');\n\nINSERT INTO services (id, name, service_code, base_price_kopecks, category_id) VALUES\n    (1, 'Мужская стрижка', 'O01', 50000, 1),\n    (2, 'Укладка волос', 'O02', 50000, 1),\n    (3, 'Аппаратный маникюр', 'O03', 100000, 2),\n    (4, 'Покрытие гель-лак', 'O04', 100000, 2),\n    (5, 'Чистка лица', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO appointments\n    (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO appointments (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE appointments SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO appointments (id, service_id, client_id, recorded_on, duration_minutes, total_kopecks) VALUES (...);\nUPDATE appointments SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, service_id, client_id, recorded_on, duration_minutes, total_kopecks, status FROM appointments ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 12: «Салон красоты»",
      "href": "topic-09.html#practical-12"
    }
  },
  {
    "id": "085",
    "title": "Доставка · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "13. Доставка",
    "prompt": "Создайте 4 таблицы базы «Доставка» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) districts (id, name UNIQUE);\n2) couriers (id, name, staff_number (уникальный), district_id (FK на districts с ON DELETE RESTRICT));\n3) clients (id, full_name, client_code UNIQUE, phone NULLABLE);\n4) deliveries (id, courier_id (FK), client_id (FK), recorded_on (TEXT), delivery_address (TEXT NOT NULL), parcels (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'completed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE districts (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE couriers (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE deliveries (\n    id INTEGER PRIMARY KEY,\n    courier_id INTEGER NOT NULL REFERENCES couriers(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    delivery_address TEXT NOT NULL,\n    parcels INTEGER NOT NULL CHECK(typeof(parcels) = 'integer' AND parcels > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (districts, clients) к couriers и таблице событий deliveries. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE districts (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE couriers (... REFERENCES districts(id) ON DELETE RESTRICT);\nCREATE TABLE clients (...);\nCREATE TABLE deliveries (... CHECK(status IN ('planned', 'completed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "districts",
        "couriers",
        "clients",
        "deliveries"
      ],
      "probes": [
        {
          "sql": "INSERT INTO districts VALUES (1, 'Тест');\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES (1, 'Объект А', 'O01', 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO deliveries (id, courier_id, client_id, recorded_on, parcels, total_kopecks, delivery_address) VALUES (1, 1, 1, '2026-10-15', 2, 10000, 'Учебное значение');",
          "query": "SELECT status FROM deliveries WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO districts VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO districts VALUES (1, 'Тест');\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES (1, 'Объект А', 'O01', 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO deliveries (id, courier_id, client_id, recorded_on, parcels, total_kopecks, delivery_address) VALUES (2, 99, 1, '2026-10-15', 2, 10000, 'Учебное значение');",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO districts VALUES (1, 'Тест');\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES (1, 'Объект А', 'O01', 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO deliveries (id, courier_id, client_id, recorded_on, parcels, total_kopecks, delivery_address) VALUES (3, 1, 1, '2026-10-15', 0, 10000, 'Учебное значение');",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO districts VALUES (1, 'Тест');\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES (1, 'Объект А', 'O01', 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO deliveries (id, courier_id, client_id, recorded_on, parcels, total_kopecks, status, delivery_address) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong', 'Учебное значение');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 13: «Доставка»",
      "href": "topic-09.html#practical-13"
    }
  },
  {
    "id": "086",
    "title": "Доставка · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "13. Доставка",
    "prompt": "Выведите список заказов из deliveries с названием/номером из couriers и ФИО из clients. Столбцы строго в порядке: id, object_name, full_name, recorded_on, parcels, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE districts (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE couriers (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE deliveries (\n    id INTEGER PRIMARY KEY,\n    courier_id INTEGER NOT NULL REFERENCES couriers(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    delivery_address TEXT NOT NULL,\n    parcels INTEGER NOT NULL CHECK(typeof(parcels) = 'integer' AND parcels > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO districts VALUES\n    (1, 'Центральный'),\n    (2, 'Северный'),\n    (3, 'Южный');\n\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES\n    (1, 'Орлов П.А.', 'O01', 1),\n    (2, 'Васильев К.М.', 'O02', 1),\n    (3, 'Громов С.Н.', 'O03', 2),\n    (4, 'Белов А.Р.', 'O04', 2),\n    (5, 'Захаров В.Д.', 'O05', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO deliveries\n    (id, courier_id, client_id, recorded_on, parcels, total_kopecks, status, delivery_address)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'ул. Ленина, 10'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'пр. Мира, 25'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'ул. Садовая, 4'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'ул. Парковая, 12'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'ул. Лесная, 7'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'ул. Речная, 3');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.parcels, f.total_kopecks, f.status\nFROM deliveries AS f\nJOIN couriers AS o ON o.id = f.courier_id\nJOIN clients AS u ON u.id = f.client_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица deliveries ссылается сразу на couriers (через courier_id) и clients (через client_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.parcels, f.total_kopecks, f.status\nFROM deliveries AS f\nJOIN couriers AS o ON ...\nJOIN clients AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 13: «Доставка»",
      "href": "topic-09.html#practical-13"
    }
  },
  {
    "id": "087",
    "title": "Доставка · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "13. Доставка",
    "prompt": "Найдите записи из deliveries выбранной группы (district_id = 1 в таблице couriers) за октябрь 2026 года со статусом 'completed' и total_kopecks > 0. Верните все столбцы таблицы deliveries (f.*).",
    "schema": "CREATE TABLE districts (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE couriers (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE deliveries (\n    id INTEGER PRIMARY KEY,\n    courier_id INTEGER NOT NULL REFERENCES couriers(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    delivery_address TEXT NOT NULL,\n    parcels INTEGER NOT NULL CHECK(typeof(parcels) = 'integer' AND parcels > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO districts VALUES\n    (1, 'Центральный'),\n    (2, 'Северный'),\n    (3, 'Южный');\n\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES\n    (1, 'Орлов П.А.', 'O01', 1),\n    (2, 'Васильев К.М.', 'O02', 1),\n    (3, 'Громов С.Н.', 'O03', 2),\n    (4, 'Белов А.Р.', 'O04', 2),\n    (5, 'Захаров В.Д.', 'O05', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO deliveries\n    (id, courier_id, client_id, recorded_on, parcels, total_kopecks, status, delivery_address)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'ул. Ленина, 10'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'пр. Мира, 25'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'ул. Садовая, 4'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'ул. Парковая, 12'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'ул. Лесная, 7'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'ул. Речная, 3');",
    "reference": "SELECT f.*\nFROM deliveries AS f\nJOIN couriers AS o ON o.id = f.courier_id\nWHERE o.district_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините deliveries с couriers, чтобы проверить district_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM deliveries AS f\nJOIN couriers AS o ON o.id = f.courier_id\nWHERE o.district_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 13: «Доставка»",
      "href": "topic-09.html#practical-13"
    }
  },
  {
    "id": "088",
    "title": "Доставка · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "13. Доставка",
    "prompt": "Для участников из clients, имеющих не менее двух записей со статусом 'completed' в deliveries, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE districts (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE couriers (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE deliveries (\n    id INTEGER PRIMARY KEY,\n    courier_id INTEGER NOT NULL REFERENCES couriers(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    delivery_address TEXT NOT NULL,\n    parcels INTEGER NOT NULL CHECK(typeof(parcels) = 'integer' AND parcels > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO districts VALUES\n    (1, 'Центральный'),\n    (2, 'Северный'),\n    (3, 'Южный');\n\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES\n    (1, 'Орлов П.А.', 'O01', 1),\n    (2, 'Васильев К.М.', 'O02', 1),\n    (3, 'Громов С.Н.', 'O03', 2),\n    (4, 'Белов А.Р.', 'O04', 2),\n    (5, 'Захаров В.Д.', 'O05', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO deliveries\n    (id, courier_id, client_id, recorded_on, parcels, total_kopecks, status, delivery_address)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'ул. Ленина, 10'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'пр. Мира, 25'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'ул. Садовая, 4'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'ул. Парковая, 12'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'ул. Лесная, 7'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'ул. Речная, 3');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN deliveries AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'completed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN deliveries AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 13: «Доставка»",
      "href": "topic-09.html#practical-13"
    }
  },
  {
    "id": "089",
    "title": "Доставка · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "13. Доставка",
    "prompt": "Найдите участников из таблицы clients, у которых нет ни одной записи в deliveries (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE districts (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE couriers (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE deliveries (\n    id INTEGER PRIMARY KEY,\n    courier_id INTEGER NOT NULL REFERENCES couriers(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    delivery_address TEXT NOT NULL,\n    parcels INTEGER NOT NULL CHECK(typeof(parcels) = 'integer' AND parcels > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO districts VALUES\n    (1, 'Центральный'),\n    (2, 'Северный'),\n    (3, 'Южный');\n\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES\n    (1, 'Орлов П.А.', 'O01', 1),\n    (2, 'Васильев К.М.', 'O02', 1),\n    (3, 'Громов С.Н.', 'O03', 2),\n    (4, 'Белов А.Р.', 'O04', 2),\n    (5, 'Захаров В.Д.', 'O05', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO deliveries\n    (id, courier_id, client_id, recorded_on, parcels, total_kopecks, status, delivery_address)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'ул. Ленина, 10'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'пр. Мира, 25'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'ул. Садовая, 4'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'ул. Парковая, 12'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'ул. Лесная, 7'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'ул. Речная, 3');",
    "reference": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM deliveries AS f WHERE f.client_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в deliveries через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM deliveries AS f WHERE f.client_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 13: «Доставка»",
      "href": "topic-09.html#practical-13"
    }
  },
  {
    "id": "090",
    "title": "Доставка · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "13. Доставка",
    "prompt": "Найдите записи в deliveries со статусом 'completed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'completed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE districts (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE couriers (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE deliveries (\n    id INTEGER PRIMARY KEY,\n    courier_id INTEGER NOT NULL REFERENCES couriers(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    delivery_address TEXT NOT NULL,\n    parcels INTEGER NOT NULL CHECK(typeof(parcels) = 'integer' AND parcels > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO districts VALUES\n    (1, 'Центральный'),\n    (2, 'Северный'),\n    (3, 'Южный');\n\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES\n    (1, 'Орлов П.А.', 'O01', 1),\n    (2, 'Васильев К.М.', 'O02', 1),\n    (3, 'Громов С.Н.', 'O03', 2),\n    (4, 'Белов А.Р.', 'O04', 2),\n    (5, 'Захаров В.Д.', 'O05', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO deliveries\n    (id, courier_id, client_id, recorded_on, parcels, total_kopecks, status, delivery_address)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'ул. Ленина, 10'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'пр. Мира, 25'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'ул. Садовая, 4'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'ул. Парковая, 12'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'ул. Лесная, 7'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'ул. Речная, 3');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM deliveries AS f\nWHERE f.status = 'completed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM deliveries WHERE status = 'completed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'completed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM deliveries\nWHERE status = 'completed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM deliveries WHERE status = 'completed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'completed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 13: «Доставка»",
      "href": "topic-09.html#practical-13"
    }
  },
  {
    "id": "091",
    "title": "Доставка · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "13. Доставка",
    "prompt": "Выполните одной транзакцией: добавьте в deliveries запись с id = 7 (courier_id = 4, client_id = 3, recorded_on = '2026-10-22', parcels = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию) В поле delivery_address укажите любую непустую строку, например 'ул. Кирова, 18'., затем измените её статус на 'completed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE districts (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE couriers (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    staff_number TEXT NOT NULL UNIQUE,\n    district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE deliveries (\n    id INTEGER PRIMARY KEY,\n    courier_id INTEGER NOT NULL REFERENCES couriers(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    delivery_address TEXT NOT NULL,\n    parcels INTEGER NOT NULL CHECK(typeof(parcels) = 'integer' AND parcels > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO districts VALUES\n    (1, 'Центральный'),\n    (2, 'Северный'),\n    (3, 'Южный');\n\nINSERT INTO couriers (id, name, staff_number, district_id) VALUES\n    (1, 'Орлов П.А.', 'O01', 1),\n    (2, 'Васильев К.М.', 'O02', 1),\n    (3, 'Громов С.Н.', 'O03', 2),\n    (4, 'Белов А.Р.', 'O04', 2),\n    (5, 'Захаров В.Д.', 'O05', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO deliveries\n    (id, courier_id, client_id, recorded_on, parcels, total_kopecks, status, delivery_address)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'ул. Ленина, 10'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'пр. Мира, 25'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'ул. Садовая, 4'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'ул. Парковая, 12'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'ул. Лесная, 7'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'ул. Речная, 3');",
    "reference": "BEGIN;\nINSERT INTO deliveries (id, courier_id, client_id, recorded_on, parcels, total_kopecks, delivery_address)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000, 'ул. Кирова, 18');\nUPDATE deliveries SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO deliveries (id, courier_id, client_id, recorded_on, parcels, total_kopecks, delivery_address) VALUES (...);\nUPDATE deliveries SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, courier_id, client_id, recorded_on, parcels, total_kopecks, status FROM deliveries ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 13: «Доставка»",
      "href": "topic-09.html#practical-13"
    }
  },
  {
    "id": "092",
    "title": "Ремонт техники · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "14. Ремонт техники",
    "prompt": "Создайте 4 таблицы базы «Ремонт техники» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) device_types (id, name UNIQUE);\n2) devices (id, name, inventory_number (уникальный), model (TEXT NOT NULL), device_type_id (FK на device_types с ON DELETE RESTRICT));\n3) clients (id, full_name, client_code UNIQUE, phone NULLABLE);\n4) repairs (id, device_id (FK), client_id (FK), requested_on (TEXT), fault_description (TEXT NOT NULL), labor_hours (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'completed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE device_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE devices (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    model TEXT NOT NULL,\n    device_type_id INTEGER NOT NULL REFERENCES device_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE repairs (\n    id INTEGER PRIMARY KEY,\n    device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    requested_on TEXT NOT NULL,\n    fault_description TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (device_types, clients) к devices и таблице событий repairs. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE device_types (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE devices (... REFERENCES device_types(id) ON DELETE RESTRICT);\nCREATE TABLE clients (...);\nCREATE TABLE repairs (... CHECK(status IN ('planned', 'completed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "device_types",
        "devices",
        "clients",
        "repairs"
      ],
      "probes": [
        {
          "sql": "INSERT INTO device_types VALUES (1, 'Тест');\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES (1, 'Объект А', 'O01', 'Модель А', 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO repairs (id, device_id, client_id, requested_on, labor_hours, total_kopecks, fault_description) VALUES (1, 1, 1, '2026-10-15', 2, 10000, 'Учебное значение');",
          "query": "SELECT status FROM repairs WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO device_types VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO device_types VALUES (1, 'Тест');\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES (1, 'Объект А', 'O01', 'Модель А', 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO repairs (id, device_id, client_id, requested_on, labor_hours, total_kopecks, fault_description) VALUES (2, 99, 1, '2026-10-15', 2, 10000, 'Учебное значение');",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO device_types VALUES (1, 'Тест');\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES (1, 'Объект А', 'O01', 'Модель А', 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO repairs (id, device_id, client_id, requested_on, labor_hours, total_kopecks, fault_description) VALUES (3, 1, 1, '2026-10-15', 0, 10000, 'Учебное значение');",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO device_types VALUES (1, 'Тест');\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES (1, 'Объект А', 'O01', 'Модель А', 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO repairs (id, device_id, client_id, requested_on, labor_hours, total_kopecks, status, fault_description) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong', 'Учебное значение');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 14: «Ремонт техники»",
      "href": "topic-09.html#practical-14"
    }
  },
  {
    "id": "093",
    "title": "Ремонт техники · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "14. Ремонт техники",
    "prompt": "Выведите список заявок из repairs с названием/номером из devices и ФИО из clients. Столбцы строго в порядке: id, object_name, full_name, requested_on, labor_hours, total_kopecks, status. Отсортируйте по requested_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE device_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE devices (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    model TEXT NOT NULL,\n    device_type_id INTEGER NOT NULL REFERENCES device_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE repairs (\n    id INTEGER PRIMARY KEY,\n    device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    requested_on TEXT NOT NULL,\n    fault_description TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO device_types VALUES\n    (1, 'Холодильники'),\n    (2, 'Стиральные машины'),\n    (3, 'Пылесосы');\n\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES\n    (1, 'Холодильник Атлант', 'O01', 'Модель А', 1),\n    (2, 'Холодильник Индезит', 'O02', 'Модель А', 1),\n    (3, 'Машина Бош', 'O03', 'Модель А', 2),\n    (4, 'Машина LG', 'O04', 'Модель А', 2),\n    (5, 'Пылесос Филипс', 'O05', 'Модель А', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO repairs\n    (id, device_id, client_id, requested_on, labor_hours, total_kopecks, status, fault_description)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'Не морозит камера'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'Шум компрессора'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'Не сливает воду'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'Ошибка дисплея'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'Слабая тяга'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'Не включается');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.requested_on, f.labor_hours, f.total_kopecks, f.status\nFROM repairs AS f\nJOIN devices AS o ON o.id = f.device_id\nJOIN clients AS u ON u.id = f.client_id\nORDER BY f.requested_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица repairs ссылается сразу на devices (через device_id) и clients (через client_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.requested_on, f.labor_hours, f.total_kopecks, f.status\nFROM repairs AS f\nJOIN devices AS o ON ...\nJOIN clients AS u ON ...\nORDER BY f.requested_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 14: «Ремонт техники»",
      "href": "topic-09.html#practical-14"
    }
  },
  {
    "id": "094",
    "title": "Ремонт техники · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "14. Ремонт техники",
    "prompt": "Найдите записи из repairs выбранной группы (device_type_id = 1 в таблице devices) за октябрь 2026 года со статусом 'completed' и total_kopecks > 0. Верните все столбцы таблицы repairs (f.*).",
    "schema": "CREATE TABLE device_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE devices (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    model TEXT NOT NULL,\n    device_type_id INTEGER NOT NULL REFERENCES device_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE repairs (\n    id INTEGER PRIMARY KEY,\n    device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    requested_on TEXT NOT NULL,\n    fault_description TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO device_types VALUES\n    (1, 'Холодильники'),\n    (2, 'Стиральные машины'),\n    (3, 'Пылесосы');\n\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES\n    (1, 'Холодильник Атлант', 'O01', 'Модель А', 1),\n    (2, 'Холодильник Индезит', 'O02', 'Модель А', 1),\n    (3, 'Машина Бош', 'O03', 'Модель А', 2),\n    (4, 'Машина LG', 'O04', 'Модель А', 2),\n    (5, 'Пылесос Филипс', 'O05', 'Модель А', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO repairs\n    (id, device_id, client_id, requested_on, labor_hours, total_kopecks, status, fault_description)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'Не морозит камера'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'Шум компрессора'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'Не сливает воду'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'Ошибка дисплея'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'Слабая тяга'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'Не включается');",
    "reference": "SELECT f.*\nFROM repairs AS f\nJOIN devices AS o ON o.id = f.device_id\nWHERE o.device_type_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.requested_on >= '2026-10-01' AND f.requested_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините repairs с devices, чтобы проверить device_type_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM repairs AS f\nJOIN devices AS o ON o.id = f.device_id\nWHERE o.device_type_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.requested_on >= '2026-10-01' AND f.requested_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 14: «Ремонт техники»",
      "href": "topic-09.html#practical-14"
    }
  },
  {
    "id": "095",
    "title": "Ремонт техники · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "14. Ремонт техники",
    "prompt": "Для участников из clients, имеющих не менее двух записей со статусом 'completed' в repairs, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE device_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE devices (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    model TEXT NOT NULL,\n    device_type_id INTEGER NOT NULL REFERENCES device_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE repairs (\n    id INTEGER PRIMARY KEY,\n    device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    requested_on TEXT NOT NULL,\n    fault_description TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO device_types VALUES\n    (1, 'Холодильники'),\n    (2, 'Стиральные машины'),\n    (3, 'Пылесосы');\n\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES\n    (1, 'Холодильник Атлант', 'O01', 'Модель А', 1),\n    (2, 'Холодильник Индезит', 'O02', 'Модель А', 1),\n    (3, 'Машина Бош', 'O03', 'Модель А', 2),\n    (4, 'Машина LG', 'O04', 'Модель А', 2),\n    (5, 'Пылесос Филипс', 'O05', 'Модель А', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO repairs\n    (id, device_id, client_id, requested_on, labor_hours, total_kopecks, status, fault_description)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'Не морозит камера'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'Шум компрессора'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'Не сливает воду'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'Ошибка дисплея'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'Слабая тяга'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'Не включается');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN repairs AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'completed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN repairs AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 14: «Ремонт техники»",
      "href": "topic-09.html#practical-14"
    }
  },
  {
    "id": "096",
    "title": "Ремонт техники · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "14. Ремонт техники",
    "prompt": "Найдите участников из таблицы clients, у которых нет ни одной записи в repairs (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE device_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE devices (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    model TEXT NOT NULL,\n    device_type_id INTEGER NOT NULL REFERENCES device_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE repairs (\n    id INTEGER PRIMARY KEY,\n    device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    requested_on TEXT NOT NULL,\n    fault_description TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO device_types VALUES\n    (1, 'Холодильники'),\n    (2, 'Стиральные машины'),\n    (3, 'Пылесосы');\n\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES\n    (1, 'Холодильник Атлант', 'O01', 'Модель А', 1),\n    (2, 'Холодильник Индезит', 'O02', 'Модель А', 1),\n    (3, 'Машина Бош', 'O03', 'Модель А', 2),\n    (4, 'Машина LG', 'O04', 'Модель А', 2),\n    (5, 'Пылесос Филипс', 'O05', 'Модель А', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO repairs\n    (id, device_id, client_id, requested_on, labor_hours, total_kopecks, status, fault_description)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'Не морозит камера'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'Шум компрессора'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'Не сливает воду'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'Ошибка дисплея'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'Слабая тяга'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'Не включается');",
    "reference": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM repairs AS f WHERE f.client_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в repairs через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM repairs AS f WHERE f.client_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 14: «Ремонт техники»",
      "href": "topic-09.html#practical-14"
    }
  },
  {
    "id": "097",
    "title": "Ремонт техники · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "14. Ремонт техники",
    "prompt": "Найдите записи в repairs со статусом 'completed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'completed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE device_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE devices (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    model TEXT NOT NULL,\n    device_type_id INTEGER NOT NULL REFERENCES device_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE repairs (\n    id INTEGER PRIMARY KEY,\n    device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    requested_on TEXT NOT NULL,\n    fault_description TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO device_types VALUES\n    (1, 'Холодильники'),\n    (2, 'Стиральные машины'),\n    (3, 'Пылесосы');\n\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES\n    (1, 'Холодильник Атлант', 'O01', 'Модель А', 1),\n    (2, 'Холодильник Индезит', 'O02', 'Модель А', 1),\n    (3, 'Машина Бош', 'O03', 'Модель А', 2),\n    (4, 'Машина LG', 'O04', 'Модель А', 2),\n    (5, 'Пылесос Филипс', 'O05', 'Модель А', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO repairs\n    (id, device_id, client_id, requested_on, labor_hours, total_kopecks, status, fault_description)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'Не морозит камера'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'Шум компрессора'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'Не сливает воду'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'Ошибка дисплея'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'Слабая тяга'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'Не включается');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM repairs AS f\nWHERE f.status = 'completed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM repairs WHERE status = 'completed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'completed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM repairs\nWHERE status = 'completed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM repairs WHERE status = 'completed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'completed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 14: «Ремонт техники»",
      "href": "topic-09.html#practical-14"
    }
  },
  {
    "id": "098",
    "title": "Ремонт техники · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "14. Ремонт техники",
    "prompt": "Выполните одной транзакцией: добавьте в repairs запись с id = 7 (device_id = 4, client_id = 3, requested_on = '2026-10-22', labor_hours = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию) В поле fault_description укажите любую непустую строку, например 'Замена подшипника'., затем измените её статус на 'completed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE device_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE devices (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    inventory_number TEXT NOT NULL UNIQUE,\n    model TEXT NOT NULL,\n    device_type_id INTEGER NOT NULL REFERENCES device_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE repairs (\n    id INTEGER PRIMARY KEY,\n    device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    requested_on TEXT NOT NULL,\n    fault_description TEXT NOT NULL,\n    labor_hours INTEGER NOT NULL CHECK(typeof(labor_hours) = 'integer' AND labor_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO device_types VALUES\n    (1, 'Холодильники'),\n    (2, 'Стиральные машины'),\n    (3, 'Пылесосы');\n\nINSERT INTO devices (id, name, inventory_number, model, device_type_id) VALUES\n    (1, 'Холодильник Атлант', 'O01', 'Модель А', 1),\n    (2, 'Холодильник Индезит', 'O02', 'Модель А', 1),\n    (3, 'Машина Бош', 'O03', 'Модель А', 2),\n    (4, 'Машина LG', 'O04', 'Модель А', 2),\n    (5, 'Пылесос Филипс', 'O05', 'Модель А', 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO repairs\n    (id, device_id, client_id, requested_on, labor_hours, total_kopecks, status, fault_description)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed', 'Не морозит камера'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed', 'Шум компрессора'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed', 'Не сливает воду'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed', 'Ошибка дисплея'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned', 'Слабая тяга'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled', 'Не включается');",
    "reference": "BEGIN;\nINSERT INTO repairs (id, device_id, client_id, requested_on, labor_hours, total_kopecks, fault_description)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000, 'Замена подшипника');\nUPDATE repairs SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO repairs (id, device_id, client_id, requested_on, labor_hours, total_kopecks, fault_description) VALUES (...);\nUPDATE repairs SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, device_id, client_id, requested_on, labor_hours, total_kopecks, status FROM repairs ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 14: «Ремонт техники»",
      "href": "topic-09.html#practical-14"
    }
  },
  {
    "id": "099",
    "title": "Фотостудия · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "15. Фотостудия",
    "prompt": "Создайте 4 таблицы базы «Фотостудия» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) hall_types (id, name UNIQUE);\n2) halls (id, name, hall_code (уникальный), hourly_price_kopecks (целое >= 0), hall_type_id (FK на hall_types с ON DELETE RESTRICT));\n3) clients (id, full_name, client_code UNIQUE, phone NULLABLE);\n4) bookings (id, hall_id (FK), client_id (FK), recorded_on (TEXT), rental_hours (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'completed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE hall_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE halls (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    hall_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    hall_type_id INTEGER NOT NULL REFERENCES hall_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    rental_hours INTEGER NOT NULL CHECK(typeof(rental_hours) = 'integer' AND rental_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (hall_types, clients) к halls и таблице событий bookings. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE hall_types (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE halls (... REFERENCES hall_types(id) ON DELETE RESTRICT);\nCREATE TABLE clients (...);\nCREATE TABLE bookings (... CHECK(status IN ('planned', 'completed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "hall_types",
        "halls",
        "clients",
        "bookings"
      ],
      "probes": [
        {
          "sql": "INSERT INTO hall_types VALUES (1, 'Тест');\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO bookings (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM bookings WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO hall_types VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO hall_types VALUES (1, 'Тест');\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO bookings (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO hall_types VALUES (1, 'Тест');\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO bookings (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO hall_types VALUES (1, 'Тест');\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES (1, 'Объект А', 'O01', 50000, 1);\nINSERT INTO clients VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO bookings (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 15: «Фотостудия»",
      "href": "topic-09.html#practical-15"
    }
  },
  {
    "id": "100",
    "title": "Фотостудия · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "15. Фотостудия",
    "prompt": "Выведите список бронирований из bookings с названием/номером из halls и ФИО из clients. Столбцы строго в порядке: id, object_name, full_name, recorded_on, rental_hours, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE hall_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE halls (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    hall_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    hall_type_id INTEGER NOT NULL REFERENCES hall_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    rental_hours INTEGER NOT NULL CHECK(typeof(rental_hours) = 'integer' AND rental_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO hall_types VALUES\n    (1, 'Циклорама'),\n    (2, 'Интерьерный'),\n    (3, 'Предметный');\n\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES\n    (1, 'Белый зал', 'O01', 50000, 1),\n    (2, 'Угловая циклорама', 'O02', 50000, 1),\n    (3, 'Лофт', 'O03', 100000, 2),\n    (4, 'Скандинавия', 'O04', 100000, 2),\n    (5, 'Мини-студия', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.rental_hours, f.total_kopecks, f.status\nFROM bookings AS f\nJOIN halls AS o ON o.id = f.hall_id\nJOIN clients AS u ON u.id = f.client_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица bookings ссылается сразу на halls (через hall_id) и clients (через client_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.rental_hours, f.total_kopecks, f.status\nFROM bookings AS f\nJOIN halls AS o ON ...\nJOIN clients AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 15: «Фотостудия»",
      "href": "topic-09.html#practical-15"
    }
  },
  {
    "id": "101",
    "title": "Фотостудия · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "15. Фотостудия",
    "prompt": "Найдите записи из bookings выбранной группы (hall_type_id = 1 в таблице halls) за октябрь 2026 года со статусом 'completed' и total_kopecks > 0. Верните все столбцы таблицы bookings (f.*).",
    "schema": "CREATE TABLE hall_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE halls (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    hall_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    hall_type_id INTEGER NOT NULL REFERENCES hall_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    rental_hours INTEGER NOT NULL CHECK(typeof(rental_hours) = 'integer' AND rental_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO hall_types VALUES\n    (1, 'Циклорама'),\n    (2, 'Интерьерный'),\n    (3, 'Предметный');\n\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES\n    (1, 'Белый зал', 'O01', 50000, 1),\n    (2, 'Угловая циклорама', 'O02', 50000, 1),\n    (3, 'Лофт', 'O03', 100000, 2),\n    (4, 'Скандинавия', 'O04', 100000, 2),\n    (5, 'Мини-студия', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM bookings AS f\nJOIN halls AS o ON o.id = f.hall_id\nWHERE o.hall_type_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините bookings с halls, чтобы проверить hall_type_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM bookings AS f\nJOIN halls AS o ON o.id = f.hall_id\nWHERE o.hall_type_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 15: «Фотостудия»",
      "href": "topic-09.html#practical-15"
    }
  },
  {
    "id": "102",
    "title": "Фотостудия · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "15. Фотостудия",
    "prompt": "Для участников из clients, имеющих не менее двух записей со статусом 'completed' в bookings, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE hall_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE halls (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    hall_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    hall_type_id INTEGER NOT NULL REFERENCES hall_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    rental_hours INTEGER NOT NULL CHECK(typeof(rental_hours) = 'integer' AND rental_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO hall_types VALUES\n    (1, 'Циклорама'),\n    (2, 'Интерьерный'),\n    (3, 'Предметный');\n\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES\n    (1, 'Белый зал', 'O01', 50000, 1),\n    (2, 'Угловая циклорама', 'O02', 50000, 1),\n    (3, 'Лофт', 'O03', 100000, 2),\n    (4, 'Скандинавия', 'O04', 100000, 2),\n    (5, 'Мини-студия', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN bookings AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'completed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM clients AS u\nJOIN bookings AS f ON f.client_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 15: «Фотостудия»",
      "href": "topic-09.html#practical-15"
    }
  },
  {
    "id": "103",
    "title": "Фотостудия · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "15. Фотостудия",
    "prompt": "Найдите участников из таблицы clients, у которых нет ни одной записи в bookings (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE hall_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE halls (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    hall_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    hall_type_id INTEGER NOT NULL REFERENCES hall_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    rental_hours INTEGER NOT NULL CHECK(typeof(rental_hours) = 'integer' AND rental_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO hall_types VALUES\n    (1, 'Циклорама'),\n    (2, 'Интерьерный'),\n    (3, 'Предметный');\n\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES\n    (1, 'Белый зал', 'O01', 50000, 1),\n    (2, 'Угловая циклорама', 'O02', 50000, 1),\n    (3, 'Лофт', 'O03', 100000, 2),\n    (4, 'Скандинавия', 'O04', 100000, 2),\n    (5, 'Мини-студия', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM bookings AS f WHERE f.client_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в bookings через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM clients AS u\nWHERE NOT EXISTS (SELECT 1 FROM bookings AS f WHERE f.client_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 15: «Фотостудия»",
      "href": "topic-09.html#practical-15"
    }
  },
  {
    "id": "104",
    "title": "Фотостудия · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "15. Фотостудия",
    "prompt": "Найдите записи в bookings со статусом 'completed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'completed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE hall_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE halls (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    hall_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    hall_type_id INTEGER NOT NULL REFERENCES hall_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    rental_hours INTEGER NOT NULL CHECK(typeof(rental_hours) = 'integer' AND rental_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO hall_types VALUES\n    (1, 'Циклорама'),\n    (2, 'Интерьерный'),\n    (3, 'Предметный');\n\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES\n    (1, 'Белый зал', 'O01', 50000, 1),\n    (2, 'Угловая циклорама', 'O02', 50000, 1),\n    (3, 'Лофт', 'O03', 100000, 2),\n    (4, 'Скандинавия', 'O04', 100000, 2),\n    (5, 'Мини-студия', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM bookings AS f\nWHERE f.status = 'completed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM bookings WHERE status = 'completed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'completed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM bookings\nWHERE status = 'completed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM bookings WHERE status = 'completed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'completed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 15: «Фотостудия»",
      "href": "topic-09.html#practical-15"
    }
  },
  {
    "id": "105",
    "title": "Фотостудия · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "15. Фотостудия",
    "prompt": "Выполните одной транзакцией: добавьте в bookings запись с id = 7 (hall_id = 4, client_id = 3, recorded_on = '2026-10-22', rental_hours = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'completed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE hall_types (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE halls (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    hall_code TEXT NOT NULL UNIQUE,\n    hourly_price_kopecks INTEGER NOT NULL CHECK(typeof(hourly_price_kopecks)='integer' AND hourly_price_kopecks >= 0),\n    hall_type_id INTEGER NOT NULL REFERENCES hall_types(id) ON DELETE RESTRICT\n);\nCREATE TABLE clients (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    client_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE bookings (\n    id INTEGER PRIMARY KEY,\n    hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE RESTRICT,\n    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    rental_hours INTEGER NOT NULL CHECK(typeof(rental_hours) = 'integer' AND rental_hours > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO hall_types VALUES\n    (1, 'Циклорама'),\n    (2, 'Интерьерный'),\n    (3, 'Предметный');\n\nINSERT INTO halls (id, name, hall_code, hourly_price_kopecks, hall_type_id) VALUES\n    (1, 'Белый зал', 'O01', 50000, 1),\n    (2, 'Угловая циклорама', 'O02', 50000, 1),\n    (3, 'Лофт', 'O03', 100000, 2),\n    (4, 'Скандинавия', 'O04', 100000, 2),\n    (5, 'Мини-студия', 'O05', 150000, 3);\n\nINSERT INTO clients VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO bookings\n    (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO bookings (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE bookings SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO bookings (id, hall_id, client_id, recorded_on, rental_hours, total_kopecks) VALUES (...);\nUPDATE bookings SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, hall_id, client_id, recorded_on, rental_hours, total_kopecks, status FROM bookings ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 15: «Фотостудия»",
      "href": "topic-09.html#practical-15"
    }
  },
  {
    "id": "106",
    "title": "Типография · создание таблиц",
    "topic": "Таблицы и ограничения",
    "difficulty": "Сложная",
    "variant": "16. Типография",
    "prompt": "Создайте 4 таблицы базы «Типография» со всеми связями ON DELETE RESTRICT и ограничениями:\n1) categories (id, name UNIQUE);\n2) print_products (id, name, product_code (уникальный), base_price_kopecks (целое >= 0), category_id (FK на categories с ON DELETE RESTRICT));\n3) customers (id, full_name, customer_code UNIQUE, phone NULLABLE);\n4) print_orders (id, print_product_id (FK), customer_id (FK), recorded_on (TEXT), copies (целое > 0), total_kopecks (целое >= 0), status (DEFAULT 'planned', CHECK в ('planned', 'completed', 'canceled'))).",
    "schema": "",
    "data": "",
    "reference": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE print_products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    product_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE customers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    customer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE print_orders (\n    id INTEGER PRIMARY KEY,\n    print_product_id INTEGER NOT NULL REFERENCES print_products(id) ON DELETE RESTRICT,\n    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    copies INTEGER NOT NULL CHECK(typeof(copies) = 'integer' AND copies > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "hints": {
      "clue": "Опишите таблицы в порядке от справочников (categories, customers) к print_products и таблице событий print_orders. На всех внешних ключах укажите ON DELETE RESTRICT.",
      "skeleton": "CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE print_products (... REFERENCES categories(id) ON DELETE RESTRICT);\nCREATE TABLE customers (...);\nCREATE TABLE print_orders (... CHECK(status IN ('planned', 'completed', 'canceled')));",
      "explanation": "Ключевые таблицы создаются в порядке зависимостей, а ограничения NOT NULL, UNIQUE, CHECK и FOREIGN KEY ON DELETE RESTRICT защищают целостность данных прямо в базе."
    },
    "check": {
      "type": "schema",
      "tables": [
        "categories",
        "print_products",
        "customers",
        "print_orders"
      ],
      "probes": [
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест');\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 5000, 1);\nINSERT INTO customers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO print_orders (id, print_product_id, customer_id, recorded_on, copies, total_kopecks) VALUES (1, 1, 1, '2026-10-15', 2, 10000);",
          "query": "SELECT status FROM print_orders WHERE id = 1;",
          "result": [
            [
              "planned"
            ]
          ]
        },
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест'), (2, 'Тест');",
          "error": "UNIQUE"
        },
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест');\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 5000, 1);\nINSERT INTO customers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO print_orders (id, print_product_id, customer_id, recorded_on, copies, total_kopecks) VALUES (2, 99, 1, '2026-10-15', 2, 10000);",
          "error": "FOREIGN KEY"
        },
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест');\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 5000, 1);\nINSERT INTO customers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO print_orders (id, print_product_id, customer_id, recorded_on, copies, total_kopecks) VALUES (3, 1, 1, '2026-10-15', 0, 10000);",
          "error": "CHECK"
        },
        {
          "sql": "INSERT INTO categories VALUES (1, 'Тест');\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES (1, 'Объект А', 'O01', 5000, 1);\nINSERT INTO customers VALUES (1, 'Тест', 'U01', NULL);\nINSERT INTO print_orders (id, print_product_id, customer_id, recorded_on, copies, total_kopecks, status) VALUES (4, 1, 1, '2026-10-15', 1, 10000, 'wrong');",
          "error": "CHECK"
        }
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 16: «Типография»",
      "href": "topic-09.html#practical-16"
    }
  },
  {
    "id": "107",
    "title": "Типография · список с названиями",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "16. Типография",
    "prompt": "Выведите список заказов из print_orders с названием/номером из print_products и ФИО из customers. Столбцы строго в порядке: id, object_name, full_name, recorded_on, copies, total_kopecks, status. Отсортируйте по recorded_on от новых к старым, при совпадении даты — по id по убыванию.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE print_products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    product_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE customers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    customer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE print_orders (\n    id INTEGER PRIMARY KEY,\n    print_product_id INTEGER NOT NULL REFERENCES print_products(id) ON DELETE RESTRICT,\n    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    copies INTEGER NOT NULL CHECK(typeof(copies) = 'integer' AND copies > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Полиграфия'),\n    (2, 'Сувениры'),\n    (3, 'Широкоформат');\n\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES\n    (1, 'Визитки', 'O01', 5000, 1),\n    (2, 'Буклеты А4', 'O02', 5000, 1),\n    (3, 'Кружки с печатью', 'O03', 10000, 2),\n    (4, 'Блокноты А5', 'O04', 10000, 2),\n    (5, 'Баннер уличный', 'O05', 15000, 3);\n\nINSERT INTO customers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO print_orders\n    (id, print_product_id, customer_id, recorded_on, copies, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, o.name AS object_name, u.full_name,\n       f.recorded_on, f.copies, f.total_kopecks, f.status\nFROM print_orders AS f\nJOIN print_products AS o ON o.id = f.print_product_id\nJOIN customers AS u ON u.id = f.customer_id\nORDER BY f.recorded_on DESC, f.id DESC;",
    "hints": {
      "clue": "Таблица print_orders ссылается сразу на print_products (через print_product_id) и customers (через customer_id).",
      "skeleton": "SELECT f.id, o.name AS object_name, u.full_name, f.recorded_on, f.copies, f.total_kopecks, f.status\nFROM print_orders AS f\nJOIN print_products AS o ON ...\nJOIN customers AS u ON ...\nORDER BY f.recorded_on DESC, f.id DESC;",
      "explanation": "Два JOIN раскрывают оба внешних ключа, а сортировка по дате и затем по id по убыванию делает порядок однозначным."
    },
    "check": {
      "type": "select",
      "ordered": true
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 16: «Типография»",
      "href": "topic-09.html#practical-16"
    }
  },
  {
    "id": "108",
    "title": "Типография · отчёт за октябрь 2026",
    "topic": "WHERE и NULL",
    "difficulty": "Средняя",
    "variant": "16. Типография",
    "prompt": "Найдите записи из print_orders выбранной группы (category_id = 1 в таблице print_products) за октябрь 2026 года со статусом 'completed' и total_kopecks > 0. Верните все столбцы таблицы print_orders (f.*).",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE print_products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    product_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE customers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    customer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE print_orders (\n    id INTEGER PRIMARY KEY,\n    print_product_id INTEGER NOT NULL REFERENCES print_products(id) ON DELETE RESTRICT,\n    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    copies INTEGER NOT NULL CHECK(typeof(copies) = 'integer' AND copies > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Полиграфия'),\n    (2, 'Сувениры'),\n    (3, 'Широкоформат');\n\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES\n    (1, 'Визитки', 'O01', 5000, 1),\n    (2, 'Буклеты А4', 'O02', 5000, 1),\n    (3, 'Кружки с печатью', 'O03', 10000, 2),\n    (4, 'Блокноты А5', 'O04', 10000, 2),\n    (5, 'Баннер уличный', 'O05', 15000, 3);\n\nINSERT INTO customers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO print_orders\n    (id, print_product_id, customer_id, recorded_on, copies, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.*\nFROM print_orders AS f\nJOIN print_products AS o ON o.id = f.print_product_id\nWHERE o.category_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01'\nORDER BY f.id;",
    "hints": {
      "clue": "Соедините print_orders с print_products, чтобы проверить category_id = 1. Задайте полуоткрытый интервал дат октября.",
      "skeleton": "SELECT f.*\nFROM print_orders AS f\nJOIN print_products AS o ON o.id = f.print_product_id\nWHERE o.category_id = 1 AND f.status = 'completed' AND f.total_kopecks > 0\n  AND f.recorded_on >= '2026-10-01' AND f.recorded_on \u003c '2026-11-01';",
      "explanation": "Фильтр >= '2026-10-01' AND \u003c '2026-11-01' точно отбирает весь октябрь, а статус и сумма проверяются по таблице событий."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 16: «Типография»",
      "href": "topic-09.html#practical-16"
    }
  },
  {
    "id": "109",
    "title": "Типография · итоги (не менее двух)",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "16. Типография",
    "prompt": "Для участников из customers, имеющих не менее двух записей со статусом 'completed' в print_orders, выведите: id, full_name, количество таких записей и сумму поля total_kopecks.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE print_products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    product_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE customers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    customer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE print_orders (\n    id INTEGER PRIMARY KEY,\n    print_product_id INTEGER NOT NULL REFERENCES print_products(id) ON DELETE RESTRICT,\n    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    copies INTEGER NOT NULL CHECK(typeof(copies) = 'integer' AND copies > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Полиграфия'),\n    (2, 'Сувениры'),\n    (3, 'Широкоформат');\n\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES\n    (1, 'Визитки', 'O01', 5000, 1),\n    (2, 'Буклеты А4', 'O02', 5000, 1),\n    (3, 'Кружки с печатью', 'O03', 10000, 2),\n    (4, 'Блокноты А5', 'O04', 10000, 2),\n    (5, 'Баннер уличный', 'O05', 15000, 3);\n\nINSERT INTO customers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO print_orders\n    (id, print_product_id, customer_id, recorded_on, copies, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM customers AS u\nJOIN print_orders AS f ON f.customer_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2\nORDER BY u.id;",
    "hints": {
      "clue": "Отфильтруйте статус 'completed' в WHERE, сгруппируйте по u.id и u.full_name, а количество групп проверьте в HAVING.",
      "skeleton": "SELECT u.id, u.full_name, COUNT(*) AS event_count, SUM(f.total_kopecks) AS amount_kopecks\nFROM customers AS u\nJOIN print_orders AS f ON f.customer_id = u.id\nWHERE f.status = 'completed'\nGROUP BY u.id, u.full_name\nHAVING COUNT(*) >= 2;",
      "explanation": "WHERE отсеивает незавершённые строки до подсчёта, а HAVING COUNT(*) >= 2 оставляет только нужные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 16: «Типография»",
      "href": "topic-09.html#practical-16"
    }
  },
  {
    "id": "110",
    "title": "Типография · без записей",
    "topic": "Соединения",
    "difficulty": "Начальная",
    "variant": "16. Типография",
    "prompt": "Найдите участников из таблицы customers, у которых нет ни одной записи в print_orders (любого статуса). Выведите id и full_name.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE print_products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    product_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE customers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    customer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE print_orders (\n    id INTEGER PRIMARY KEY,\n    print_product_id INTEGER NOT NULL REFERENCES print_products(id) ON DELETE RESTRICT,\n    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    copies INTEGER NOT NULL CHECK(typeof(copies) = 'integer' AND copies > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Полиграфия'),\n    (2, 'Сувениры'),\n    (3, 'Широкоформат');\n\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES\n    (1, 'Визитки', 'O01', 5000, 1),\n    (2, 'Буклеты А4', 'O02', 5000, 1),\n    (3, 'Кружки с печатью', 'O03', 10000, 2),\n    (4, 'Блокноты А5', 'O04', 10000, 2),\n    (5, 'Баннер уличный', 'O05', 15000, 3);\n\nINSERT INTO customers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO print_orders\n    (id, print_product_id, customer_id, recorded_on, copies, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT u.id, u.full_name\nFROM customers AS u\nWHERE NOT EXISTS (SELECT 1 FROM print_orders AS f WHERE f.customer_id = u.id)\nORDER BY u.id;",
    "hints": {
      "clue": "Проверьте отсутствие связанных строк в print_orders через NOT EXISTS или LEFT JOIN ... WHERE f.id IS NULL.",
      "skeleton": "SELECT u.id, u.full_name\nFROM customers AS u\nWHERE NOT EXISTS (SELECT 1 FROM print_orders AS f WHERE f.customer_id = u.id);",
      "explanation": "NOT EXISTS проверяет, что в таблице событий нет ни одной строки с таким идентификатором участника, независимо от статуса."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 16: «Типография»",
      "href": "topic-09.html#practical-16"
    }
  },
  {
    "id": "111",
    "title": "Типография · выше среднего",
    "topic": "Агрегаты",
    "difficulty": "Средняя",
    "variant": "16. Типография",
    "prompt": "Найдите записи в print_orders со статусом 'completed', у которых значение total_kopecks строго больше среднего total_kopecks среди всех записей со статусом 'completed'. Выведите id и total_kopecks.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE print_products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    product_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE customers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    customer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE print_orders (\n    id INTEGER PRIMARY KEY,\n    print_product_id INTEGER NOT NULL REFERENCES print_products(id) ON DELETE RESTRICT,\n    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    copies INTEGER NOT NULL CHECK(typeof(copies) = 'integer' AND copies > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Полиграфия'),\n    (2, 'Сувениры'),\n    (3, 'Широкоформат');\n\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES\n    (1, 'Визитки', 'O01', 5000, 1),\n    (2, 'Буклеты А4', 'O02', 5000, 1),\n    (3, 'Кружки с печатью', 'O03', 10000, 2),\n    (4, 'Блокноты А5', 'O04', 10000, 2),\n    (5, 'Баннер уличный', 'O05', 15000, 3);\n\nINSERT INTO customers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO print_orders\n    (id, print_product_id, customer_id, recorded_on, copies, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "SELECT f.id, f.total_kopecks\nFROM print_orders AS f\nWHERE f.status = 'completed'\n  AND f.total_kopecks > (SELECT AVG(total_kopecks) FROM print_orders WHERE status = 'completed')\nORDER BY f.id;",
    "hints": {
      "clue": "В подзапросе AVG(total_kopecks) тоже обязательно укажите WHERE status = 'completed'.",
      "skeleton": "SELECT id, total_kopecks\nFROM print_orders\nWHERE status = 'completed'\n  AND total_kopecks > (SELECT AVG(total_kopecks) FROM print_orders WHERE status = 'completed');",
      "explanation": "Среднее вычисляется только по завершённым операциям (status = 'completed'), чтобы отменённые или черновые строки не искажали порог."
    },
    "check": {
      "type": "select"
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 16: «Типография»",
      "href": "topic-09.html#practical-16"
    }
  },
  {
    "id": "112",
    "title": "Типография · транзакция оформления",
    "topic": "Транзакции",
    "difficulty": "Сложная",
    "variant": "16. Типография",
    "prompt": "Выполните одной транзакцией: добавьте в print_orders запись с id = 7 (print_product_id = 4, customer_id = 3, recorded_on = '2026-10-22', copies = 2, total_kopecks = 40000, начальный статус 'planned' по умолчанию), затем измените её статус на 'completed' (проверив id = 7 AND status = 'planned') и зафиксируйте транзакцию.",
    "schema": "CREATE TABLE categories (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE print_products (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    product_code TEXT NOT NULL UNIQUE,\n    base_price_kopecks INTEGER NOT NULL CHECK(typeof(base_price_kopecks)='integer' AND base_price_kopecks >= 0),\n    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE customers (\n    id INTEGER PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    customer_code TEXT NOT NULL UNIQUE,\n    phone TEXT\n);\nCREATE TABLE print_orders (\n    id INTEGER PRIMARY KEY,\n    print_product_id INTEGER NOT NULL REFERENCES print_products(id) ON DELETE RESTRICT,\n    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,\n    recorded_on TEXT NOT NULL,\n    copies INTEGER NOT NULL CHECK(typeof(copies) = 'integer' AND copies > 0),\n    total_kopecks INTEGER NOT NULL CHECK(typeof(total_kopecks) = 'integer' AND total_kopecks >= 0),\n    status TEXT NOT NULL DEFAULT 'planned'\n        CHECK(status IN ('planned', 'completed', 'canceled'))\n);",
    "data": "INSERT INTO categories VALUES\n    (1, 'Полиграфия'),\n    (2, 'Сувениры'),\n    (3, 'Широкоформат');\n\nINSERT INTO print_products (id, name, product_code, base_price_kopecks, category_id) VALUES\n    (1, 'Визитки', 'O01', 5000, 1),\n    (2, 'Буклеты А4', 'O02', 5000, 1),\n    (3, 'Кружки с печатью', 'O03', 10000, 2),\n    (4, 'Блокноты А5', 'O04', 10000, 2),\n    (5, 'Баннер уличный', 'O05', 15000, 3);\n\nINSERT INTO customers VALUES\n    (1, 'Иванов И.И.', 'U01', '+79000000001'),\n    (2, 'Петров П.П.', 'U02', '+79000000002'),\n    (3, 'Сидорова А.В.', 'U03', '+79000000003'),\n    (4, 'Кузнецов Д.С.', 'U04', '+79000000004'),\n    (5, 'Смирнова Е.О.', 'U05', NULL);\n\nINSERT INTO print_orders\n    (id, print_product_id, customer_id, recorded_on, copies, total_kopecks, status)\nVALUES\n    (1, 1, 1, '2026-10-03', 2, 10000, 'completed'),\n    (2, 2, 1, '2026-10-28', 3, 30000, 'completed'),\n    (3, 1, 2, '2026-11-02', 1, 20000, 'completed'),\n    (4, 3, 3, '2026-10-15', 1, 15000, 'completed'),\n    (5, 3, 2, '2026-10-19', 1, 0, 'planned'),\n    (6, 4, 4, '2026-09-25', 2, 25000, 'canceled');",
    "reference": "BEGIN;\nINSERT INTO print_orders (id, print_product_id, customer_id, recorded_on, copies, total_kopecks)\nVALUES (7, 4, 3, '2026-10-22', 2, 40000);\nUPDATE print_orders SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
    "hints": {
      "clue": "Оберните INSERT и UPDATE в BEGIN ... COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO print_orders (id, print_product_id, customer_id, recorded_on, copies, total_kopecks) VALUES (...);\nUPDATE print_orders SET status = 'completed' WHERE id = 7 AND status = 'planned';\nCOMMIT;",
      "explanation": "Транзакция гарантирует, что добавление и смена статуса сохранятся вместе; при ошибке до COMMIT выполняют ROLLBACK."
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
        "SELECT id, print_product_id, customer_id, recorded_on, copies, total_kopecks, status FROM print_orders ORDER BY id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Вариант 16: «Типография»",
      "href": "topic-09.html#practical-16"
    }
  },
  {
    "id": "113",
    "title": "Журнал изменения статуса (триггер)",
    "topic": "Триггеры",
    "difficulty": "Сложная",
    "variant": "Дополнительные задачи (лекции)",
    "prompt": "Создайте триггер SQLite на Orders. После реального изменения status добавляйте в StatusLog(order_id, old_status, new_status) номер заказа, прежний и новый статус. Повторное присваивание того же статуса не должно добавлять запись.",
    "schema": "CREATE TABLE Orders(id INTEGER PRIMARY KEY, status TEXT NOT NULL);\nCREATE TABLE StatusLog(order_id INTEGER, old_status TEXT, new_status TEXT);",
    "data": "INSERT INTO Orders VALUES (1, 'planned');",
    "reference": "CREATE TRIGGER orders_status_log AFTER UPDATE OF status ON Orders\nWHEN OLD.status IS NOT NEW.status\nBEGIN\n  INSERT INTO StatusLog VALUES (NEW.id, OLD.status, NEW.status);\nEND;",
    "hints": {
      "clue": "Используйте AFTER UPDATE OF status и условие WHEN OLD.status IS NOT NEW.status.",
      "skeleton": "CREATE TRIGGER ... AFTER UPDATE OF status ON Orders\nWHEN OLD.status IS NOT NEW.status\nBEGIN\n  INSERT INTO StatusLog VALUES (NEW.id, OLD.status, NEW.status);\nEND;",
      "explanation": "WHEN OLD.status IS NOT NEW.status отсекает фиктивное обновление, при котором значение статуса не изменилось."
    },
    "check": {
      "type": "trigger",
      "on": "Orders",
      "timing": "AFTER UPDATE",
      "scenario": "UPDATE Orders SET status = 'planned' WHERE id = 1;\nUPDATE Orders SET status = 'completed' WHERE id = 1;",
      "observations": [
        "SELECT order_id, old_status, new_status FROM StatusLog ORDER BY rowid;",
        "SELECT id, status FROM Orders ORDER BY id;"
      ],
      "expected": [
        [
          [
            1,
            "planned",
            "completed"
          ]
        ],
        [
          [
            1,
            "completed"
          ]
        ]
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Тема 08 · триггеры SQLite",
      "href": "topic-08.html"
    }
  },
  {
    "id": "114",
    "title": "Журнал удаления заказа (триггер)",
    "topic": "Триггеры",
    "difficulty": "Сложная",
    "variant": "Дополнительные задачи (лекции)",
    "prompt": "Создайте триггер AFTER DELETE на Orders. Для каждой удалённой строки запишите в DeleteLog(order_id, old_status) её id и прежний status.",
    "schema": "CREATE TABLE Orders(id INTEGER PRIMARY KEY, status TEXT NOT NULL);\nCREATE TABLE DeleteLog(order_id INTEGER, old_status TEXT);",
    "data": "INSERT INTO Orders VALUES (1, 'planned'), (2, 'completed');",
    "reference": "CREATE TRIGGER orders_delete_log AFTER DELETE ON Orders\nBEGIN\n  INSERT INTO DeleteLog VALUES (OLD.id, OLD.status);\nEND;",
    "hints": {
      "clue": "В триггере DELETE значения удалённой строки доступны через OLD.",
      "skeleton": "CREATE TRIGGER ... AFTER DELETE ON Orders\nBEGIN\n  INSERT INTO DeleteLog VALUES (OLD.id, OLD.status);\nEND;",
      "explanation": "Для каждой удалённой записи срабатывает тело триггера и сохраняет OLD.id и OLD.status в журнал."
    },
    "check": {
      "type": "trigger",
      "on": "Orders",
      "timing": "AFTER DELETE",
      "scenario": "DELETE FROM Orders WHERE id = 2;",
      "observations": [
        "SELECT order_id, old_status FROM DeleteLog ORDER BY rowid;",
        "SELECT id, status FROM Orders ORDER BY id;"
      ],
      "expected": [
        [
          [
            2,
            "completed"
          ]
        ],
        [
          [
            1,
            "planned"
          ]
        ]
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Тема 08 · триггеры SQLite",
      "href": "topic-08.html"
    }
  },
  {
    "id": "115",
    "title": "Представление для отчёта по приёмам (VIEW)",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "Дополнительные задачи (лекции)",
    "prompt": "Создайте представление VisitReport со столбцами id, doctor_name, patient_name, visited_on на основе Visits, Doctors и Patients (соединение по doctor_id и patient_id).",
    "schema": "CREATE TABLE Doctors(id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE Patients(id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Visits(id INTEGER PRIMARY KEY, doctor_id INTEGER NOT NULL REFERENCES Doctors, patient_id INTEGER NOT NULL REFERENCES Patients, visited_on TEXT NOT NULL);",
    "data": "INSERT INTO Doctors VALUES (1, 'Смирнов');\nINSERT INTO Patients VALUES (1, 'Иванова'), (2, 'Петров');\nINSERT INTO Visits VALUES (1, 1, 1, '2026-10-05'), (2, 1, 2, '2026-10-02');",
    "reference": "CREATE VIEW VisitReport AS\nSELECT v.id, d.name AS doctor_name, p.full_name AS patient_name, v.visited_on\nFROM Visits AS v\nJOIN Doctors AS d ON d.id = v.doctor_id\nJOIN Patients AS p ON p.id = v.patient_id;",
    "hints": {
      "clue": "Представление создаётся командой CREATE VIEW VisitReport AS SELECT ...",
      "skeleton": "CREATE VIEW VisitReport AS\nSELECT v.id, d.name AS doctor_name, p.full_name AS patient_name, v.visited_on\nFROM Visits AS v JOIN Doctors AS d ON ... JOIN Patients AS p ON ...;",
      "explanation": "VIEW сохраняет запрос под коротким именем; нужный порядок строк задают при выборке из представления через ORDER BY."
    },
    "check": {
      "type": "state",
      "objects": [
        {
          "type": "view",
          "name": "VisitReport"
        }
      ],
      "observations": [
        "SELECT id, doctor_name, patient_name, visited_on FROM VisitReport ORDER BY visited_on DESC, id DESC;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Ситуация № 25",
      "href": "topic-09.html#situation-25"
    }
  },
  {
    "id": "116",
    "title": "Откат транзакции при ошибке (ROLLBACK)",
    "topic": "Транзакции",
    "difficulty": "Средняя",
    "variant": "Дополнительные задачи (лекции)",
    "prompt": "Начните транзакцию, вставьте заказ (10, 'completed') в Orders, затем откатите транзакцию через ROLLBACK, чтобы таблица осталась в исходном состоянии.",
    "schema": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY, status TEXT NOT NULL CHECK(status IN ('planned', 'completed', 'canceled')));",
    "data": "INSERT INTO Orders VALUES (1, 'planned');",
    "reference": "BEGIN;\nINSERT INTO Orders VALUES (10, 'completed');\nROLLBACK;",
    "hints": {
      "clue": "Используйте BEGIN, INSERT и ROLLBACK вместо COMMIT.",
      "skeleton": "BEGIN;\nINSERT INTO Orders VALUES (10, 'completed');\nROLLBACK;",
      "explanation": "ROLLBACK отменяет все незафиксированные изменения после BEGIN, возвращая таблицу в исходное состояние."
    },
    "check": {
      "type": "state",
      "steps": [
        "BEGIN",
        "INSERT",
        "ROLLBACK"
      ],
      "checkpoint": {
        "query": "SELECT order_id, status FROM Orders WHERE order_id = 10;",
        "expected": [
          [
            10,
            "completed"
          ]
        ]
      },
      "observations": [
        "SELECT order_id, status FROM Orders ORDER BY order_id;"
      ]
    },
    "mode": "solve",
    "source": {
      "label": "Ситуация № 27",
      "href": "topic-09.html#situation-27"
    }
  },
  {
    "id": "117",
    "title": "Сравнение с NULL",
    "topic": "WHERE и NULL",
    "difficulty": "Начальная",
    "variant": "Типичные ошибки SQL",
    "prompt": "Исправьте запрос. Верните buyer_id покупателей, у которых телефон не указан (NULL). Пустая строка не подходит.",
    "schema": "CREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, phone TEXT);",
    "data": "INSERT INTO Buyers VALUES (1, '+79990000001'), (2, NULL), (3, '');",
    "reference": "SELECT buyer_id FROM Buyers WHERE phone IS NULL;",
    "hints": {
      "clue": "Обычное = NULL возвращает неизвестный результат.",
      "skeleton": "SELECT buyer_id FROM Buyers WHERE phone IS …;",
      "explanation": "NULL проверяют оператором IS NULL. Пустая строка — отдельное значение, поэтому она не попадает в выборку."
    },
    "check": {
      "type": "select"
    },
    "mode": "debug",
    "source": {
      "label": "Ситуация № 21",
      "href": "topic-09.html#situation-21"
    },
    "starter": "SELECT buyer_id FROM Buyers WHERE phone = NULL;"
  },
  {
    "id": "118",
    "title": "Агрегат в WHERE",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "Типичные ошибки SQL",
    "prompt": "Исправьте отчёт. Верните buyer_id и суммарную стоимость продаж тех покупателей, у которых сумма строго больше 1000.",
    "schema": "CREATE TABLE Sales(sale_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL, amount INTEGER NOT NULL);",
    "data": "INSERT INTO Sales VALUES (101, 1, 600), (102, 1, 600), (103, 2, 1000);",
    "reference": "SELECT buyer_id, SUM(amount) AS total FROM Sales GROUP BY buyer_id HAVING SUM(amount) > 1000 ORDER BY buyer_id;",
    "hints": {
      "clue": "Условие на сумму по группе ставят после GROUP BY в HAVING.",
      "skeleton": "SELECT buyer_id, SUM(amount) FROM Sales GROUP BY buyer_id HAVING …;",
      "explanation": "WHERE отбирает строки до группировки, а HAVING — уже сформированные группы."
    },
    "check": {
      "type": "select"
    },
    "mode": "debug",
    "source": {
      "label": "Ситуация № 20",
      "href": "topic-09.html#situation-20"
    },
    "starter": "SELECT buyer_id, SUM(amount) FROM Sales\nWHERE SUM(amount) > 1000\nGROUP BY buyer_id;"
  },
  {
    "id": "119",
    "title": "Лишнее поле без группировки",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "Типичные ошибки SQL",
    "prompt": "Исправьте отчёт. Выведите ровно два столбца: customer_id и общее количество заказов покупателя (включая 0).",
    "schema": "CREATE TABLE Customers(customer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES Customers);",
    "data": "INSERT INTO Customers VALUES (1, 'Иванов'), (2, 'Петров'), (3, 'Сидорова');\nINSERT INTO Orders VALUES (101, 1), (102, 1), (103, 2);",
    "reference": "SELECT c.customer_id, COUNT(o.order_id) AS orders FROM Customers c LEFT JOIN Orders o USING(customer_id) GROUP BY c.customer_id ORDER BY c.customer_id;",
    "hints": {
      "clue": "Лишний неагрегированный столбец o.order_id искажает группировку по покупателю.",
      "skeleton": "SELECT c.customer_id, COUNT(o.order_id) AS orders FROM Customers c LEFT JOIN Orders o USING(customer_id) GROUP BY c.customer_id;",
      "explanation": "В SELECT оставляют только ключ группировки c.customer_id и агрегат COUNT(o.order_id)."
    },
    "check": {
      "type": "select"
    },
    "mode": "debug",
    "source": {
      "label": "Ситуация № 9 · лекция 7–8",
      "href": "topic-09.html#situation-09"
    },
    "starter": "SELECT c.customer_id, o.order_id, COUNT(o.order_id) AS orders\nFROM Customers c LEFT JOIN Orders o USING(customer_id)\nGROUP BY c.customer_id;"
  },
  {
    "id": "120",
    "title": "Потерянное условие соединения",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "Типичные ошибки SQL",
    "prompt": "Исправьте запрос. У каждой позиции продажи 101 покажите её sale_id, название связанной книги и quantity.",
    "schema": "CREATE TABLE Books(book_id INTEGER PRIMARY KEY, title TEXT NOT NULL);\nCREATE TABLE SaleItems(sale_id INTEGER NOT NULL, book_id INTEGER NOT NULL REFERENCES Books, quantity INTEGER NOT NULL, PRIMARY KEY(sale_id, book_id));",
    "data": "INSERT INTO Books VALUES (10, 'SQL'), (11, 'ER');\nINSERT INTO SaleItems VALUES (101, 10, 2), (101, 11, 1), (102, 10, 1);",
    "reference": "SELECT sale_id, title, quantity FROM SaleItems JOIN Books USING(book_id) WHERE sale_id = 101 ORDER BY book_id;",
    "hints": {
      "clue": "JOIN без ON или USING создаёт декартово произведение всех строк.",
      "skeleton": "SELECT s.sale_id, b.title, s.quantity FROM SaleItems s JOIN Books b ON … WHERE s.sale_id = 101;",
      "explanation": "Связь по ключу book_id соединяет каждую позицию только со своей книгой."
    },
    "check": {
      "type": "select"
    },
    "mode": "debug",
    "source": {
      "label": "Ситуация № 1",
      "href": "topic-09.html#situation-01"
    },
    "starter": "SELECT s.sale_id, b.title, s.quantity\nFROM SaleItems s JOIN Books b\nWHERE s.sale_id = 101;"
  },
  {
    "id": "121",
    "title": "DISTINCT вместо суммы по группе",
    "topic": "GROUP BY и HAVING",
    "difficulty": "Средняя",
    "variant": "Типичные ошибки SQL",
    "prompt": "Исправьте запрос. Верните buyer_id и сумму amount по всем продажам каждого покупателя (одинаковые суммы тоже складываются).",
    "schema": "CREATE TABLE Sales(sale_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL, amount INTEGER NOT NULL);",
    "data": "INSERT INTO Sales VALUES (1, 1, 500), (2, 1, 500), (3, 2, 300);",
    "reference": "SELECT buyer_id, SUM(amount) FROM Sales GROUP BY buyer_id;",
    "hints": {
      "clue": "DISTINCT только убирает повторы строк, а не складывает значения.",
      "skeleton": "SELECT buyer_id, SUM(amount) FROM Sales GROUP BY …;",
      "explanation": "Для итога по покупателю нужна группировка GROUP BY buyer_id и агрегат SUM(amount)."
    },
    "check": {
      "type": "select"
    },
    "mode": "debug",
    "source": {
      "label": "Тема 07 · группировка",
      "href": "topic-07.html"
    },
    "starter": "SELECT DISTINCT buyer_id, amount FROM Sales;"
  },
  {
    "id": "122",
    "title": "INNER JOIN и COUNT(*) теряют ноль",
    "topic": "Соединения",
    "difficulty": "Средняя",
    "variant": "Типичные ошибки SQL",
    "prompt": "Исправьте запрос так, чтобы выводились ВСЕ покупатели (включая тех, у кого 0 заказов) и точное число их заказов.",
    "schema": "CREATE TABLE Customers(customer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES Customers);",
    "data": "INSERT INTO Customers VALUES (1, 'Иванов'), (2, 'Петров'), (3, 'Сидорова');\nINSERT INTO Orders VALUES (101, 1), (102, 1), (103, 2);",
    "reference": "SELECT c.customer_id, COUNT(o.order_id) FROM Customers c LEFT JOIN Orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id ORDER BY c.customer_id;",
    "hints": {
      "clue": "Замените INNER JOIN на LEFT JOIN и считайте COUNT по ключу правой таблицы o.order_id.",
      "skeleton": "SELECT c.customer_id, COUNT(…) FROM Customers c LEFT JOIN Orders o ON … GROUP BY c.customer_id;",
      "explanation": "LEFT JOIN сохраняет покупателей без заказов, а COUNT(o.order_id) пропускает NULL и возвращает 0."
    },
    "check": {
      "type": "select"
    },
    "mode": "debug",
    "source": {
      "label": "Ситуация № 9",
      "href": "topic-09.html#situation-09"
    },
    "starter": "SELECT c.customer_id, COUNT(*)\nFROM Customers c INNER JOIN Orders o\n  ON o.customer_id = c.customer_id\nGROUP BY c.customer_id;"
  },
  {
    "id": "123",
    "title": "UPDATE без WHERE",
    "topic": "UPDATE",
    "difficulty": "Начальная",
    "variant": "Типичные ошибки SQL",
    "prompt": "Исправьте команду. Только заказ 101 должен получить статус closed.",
    "schema": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY, status TEXT NOT NULL);",
    "data": "INSERT INTO Orders VALUES (101, 'new'), (102, 'new'), (103, 'new');",
    "reference": "UPDATE Orders SET status = 'closed' WHERE order_id = 101;",
    "hints": {
      "clue": "Ограничьте обновление ключом order_id.",
      "skeleton": "UPDATE Orders SET status = 'closed' WHERE …;",
      "explanation": "Без WHERE команда UPDATE меняет все строки таблицы."
    },
    "check": {
      "type": "state",
      "observations": [
        "SELECT order_id, status FROM Orders ORDER BY order_id;"
      ]
    },
    "mode": "debug",
    "source": {
      "label": "Ситуация № 24",
      "href": "topic-09.html#situation-24"
    },
    "starter": "UPDATE Orders SET status = 'closed';"
  },
  {
    "id": "124",
    "title": "DELETE без WHERE",
    "topic": "DELETE",
    "difficulty": "Начальная",
    "variant": "Типичные ошибки SQL",
    "prompt": "Исправьте команду. Удалите только заказ 102. Остальные записи должны остаться.",
    "schema": "CREATE TABLE Orders(order_id INTEGER PRIMARY KEY, status TEXT NOT NULL);",
    "data": "INSERT INTO Orders VALUES (101, 'new'), (102, 'canceled'), (103, 'new');",
    "reference": "DELETE FROM Orders WHERE order_id = 102;",
    "hints": {
      "clue": "Укажите условие отбора по ключу order_id.",
      "skeleton": "DELETE FROM Orders WHERE …;",
      "explanation": "Без WHERE команда DELETE удаляет все строки таблицы."
    },
    "check": {
      "type": "state",
      "observations": [
        "SELECT order_id, status FROM Orders ORDER BY order_id;"
      ]
    },
    "mode": "debug",
    "source": {
      "label": "Тема 06 · обновление и удаление",
      "href": "topic-06.html"
    },
    "starter": "DELETE FROM Orders;"
  }
];
