const PRACTICE_SITUATIONS = [
  {
    "id": "01",
    "title": "Продажи книг и ошибочные ключи",
    "topic": "Нормализация и ключи",
    "condition": "В магазине один покупатель оформляет много продаж, каждая продажа содержит несколько книг, а книга встречается в разных продажах. ФИО покупателей могут совпадать.",
    "figureTitle": "На рисунке — ошибочная схема связей и ключей",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Buyers\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">Поле\u003c/th>\u003cth scope=\"col\">Роль / примечание\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>buyer_id\u003c/td>\u003ctd>PK\u003c/td>\u003c/tr>\u003ctr>\u003ctd>buyer_name\u003c/td>\u003ctd>(не уникально)\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Sales (1:N от Buyers, 1:1 с Books)\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">Поле\u003c/th>\u003cth scope=\"col\">Роль / ссылка\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>sale_id\u003c/td>\u003ctd>PK\u003c/td>\u003c/tr>\u003ctr>\u003ctd>buyer_name\u003c/td>\u003ctd>FK → buyer_name\u003c/td>\u003c/tr>\u003ctr>\u003ctd>book_id\u003c/td>\u003ctd>FK → Books\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Books (1:1 со Sales)\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">Поле\u003c/th>\u003cth scope=\"col\">Роль / ссылка\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>book_id\u003c/td>\u003ctd>PK\u003c/td>\u003c/tr>\u003ctr>\u003ctd>sale_id\u003c/td>\u003ctd>FK → Sales\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003c/div>",
    "assignment": [
      "Найдите нарушения связей и выбора внешнего ключа на схеме.",
      "Предложите исправленную реляционную структуру."
    ],
    "oralAnswer": "На схеме допущены три ошибки. Во-первых, Sales ссылается на неуникальное поле buyer_name, а ФИО у разных людей могут совпадать — внешний ключ обязан ссылаться на buyer_id. Во-вторых, между Sales и Books ошибочно поставлена связь 1:1 со взаимными внешними ключами book_id и sale_id: так в один чек нельзя добавить несколько книг и одну книгу нельзя продать в разных продажах. Чтобы исправить схему, убираем book_id из Sales и sale_id из Books, а связь многие ко многим раскрываем через таблицу позиций SaleItems(sale_id, book_id, quantity) с составным ключом PRIMARY KEY(sale_id, book_id) и внешними ключами на Sales и Books.",
    "note": "",
    "targetSchema": "Buyers(buyer_id PK, full_name) 1:N Sales(sale_id PK, buyer_id FK) 1:N SaleItems(sale_id FK, book_id FK, quantity, PK(sale_id, book_id)) N:1 Books(book_id PK, title).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Sales(sale_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL REFERENCES Buyers);\nCREATE TABLE Books(book_id INTEGER PRIMARY KEY, title TEXT NOT NULL);\nCREATE TABLE SaleItems(sale_id INTEGER NOT NULL REFERENCES Sales, book_id INTEGER NOT NULL REFERENCES Books, quantity INTEGER NOT NULL CHECK(quantity>0), PRIMARY KEY(sale_id,book_id));\nINSERT INTO Buyers VALUES (1,'Иванов'),(2,'Иванов');\nINSERT INTO Sales VALUES (101,1),(102,2);\nINSERT INTO Books VALUES (10,'SQL'),(11,'ER');\nINSERT INTO SaleItems VALUES (101,10,2),(101,11,1),(102,10,1);\nSELECT sale_id,title,quantity FROM SaleItems JOIN Books USING(book_id) WHERE sale_id=101 ORDER BY book_id;",
    "href": "topic-09.html#situation-01"
  },
  {
    "id": "02",
    "title": "Перепутанные уровни моделей",
    "topic": "Модели и уровни",
    "condition": "На рисунке показаны три фрагмента проектирования базы данных, но подписи уровней моделей над ними перепутаны.",
    "figureTitle": "На рисунке — перепутанные уровни моделей",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">А (подписано: Физическая)\u003c/p>\u003ccode>Покупатель -- оформляет --&gt; Заказ\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Б (подписано: Концептуальная)\u003c/p>\u003ccode>Buyers(buyer_id PK, full_name)\nOrders(order_id PK, buyer_id FK)\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">В (подписано: Логическая)\u003c/p>\u003ccode>CREATE TABLE Buyers(\n  buyer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE INDEX idx_name ON Buyers(full_name);\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Определите правильное название уровня для каждого фрагмента А, Б и В.",
      "Укажите признаки, по которым выполнена классификация."
    ],
    "oralAnswer": "Фрагмент А — концептуальный уровень: здесь описаны только сущности «Покупатель» и «Заказ» и смысл связи между ними, без таблиц, типов и ключей. Фрагмент Б — логический уровень: уже определены отношения (таблицы), столбцы, первичные ключи PK и внешний ключ FK, но без синтаксиса конкретной СУБД. Фрагмент В — физический уровень: указаны команды CREATE TABLE, конкретные типы данных SQLite и индекс idx_name для ускорения доступа.",
    "note": "В лекции 1–2 логическая и физическая модели приравнены; в лекции 2–3 они разделены так, как показано в ответе.",
    "targetSchema": "А: концептуальная (сущности и смысл связи); Б: логическая (таблицы, PK/FK); В: физическая (DDL, типы СУБД и индекс).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL REFERENCES Buyers);\nCREATE INDEX idx_name ON Buyers(full_name);\nINSERT INTO Buyers VALUES (1,'Иванов');\nINSERT INTO Orders VALUES (101,1);\nSELECT order_id,full_name FROM Orders JOIN Buyers USING(buyer_id);",
    "href": "topic-09.html#situation-02"
  },
  {
    "id": "03",
    "title": "Перепутанные типы логических моделей",
    "topic": "Модели и уровни",
    "condition": "На рисунке показаны три схемы А, Б и В, но подписи типов моделей данных перепутаны. В схеме Б линии обозначают навигационные связи между записями, а не внешние ключи SQL.",
    "figureTitle": "На рисунке — перепутанные типы моделей данных",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">А (подписано: Реляционная)\u003c/p>\u003ccode>        Организация\n        /         \\\n    Отдел 1     Отдел 2\n       |           |\n  Сотрудник 1  Сотрудник 2\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Б (подписано: Иерархическая)\u003c/p>\u003ccode>Родитель А     Родитель Б\n      \\         /\n     Общая запись\n          |\n    Дочерняя запись\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">В (подписано: Сетевая)\u003c/p>\u003ccode>Departments: dept_id PK | name\nEmployees:   emp_id PK | dept_id FK | name\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Установите, где изображены иерархическая, сетевая и реляционная модели.",
      "Объясните различие между ними."
    ],
    "oralAnswer": "Схема А — иерархическая модель: записи образуют строгое дерево, у корня нет родителя, а у каждого узла ниже ровно один родитель. Схема Б — сетевая модель: у «Общей записи» сразу два родителя, а переход к ней идёт по навигационным связям без копирования записи. Схема В — реляционная модель: данные хранятся в таблицах из строк и столбцов, а связь задаётся значениями первичного и внешнего ключей.",
    "note": "",
    "targetSchema": "А — иерархическая; Б — сетевая (навигация с общим потомком); В — реляционная (таблицы и PK/FK).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Departments(dept_id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE Employees(emp_id INTEGER PRIMARY KEY, dept_id INTEGER NOT NULL REFERENCES Departments, name TEXT NOT NULL);\nINSERT INTO Departments VALUES (1,'Склад');\nINSERT INTO Employees VALUES (1,1,'Анна'),(2,1,'Иван');\nSELECT e.name,d.name FROM Employees e JOIN Departments d USING(dept_id) ORDER BY e.emp_id;",
    "href": "topic-09.html#situation-03"
  },
  {
    "id": "04",
    "title": "Пропавшие ссылки на покупателя",
    "topic": "Ограничения и целостность",
    "condition": "На рисунке приведены таблицы Customers и Orders. Каждый заказ обязан принадлежать существующему покупателю. Удалять историю заказов нельзя.",
    "figureTitle": "На рисунке — таблицы с нарушенными ссылками",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Customers\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">customer_id\u003c/th>\u003cth scope=\"col\">full_name\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>1\u003c/td>\u003ctd>Иванов\u003c/td>\u003c/tr>\u003ctr>\u003ctd>2\u003c/td>\u003ctd>Петров\u003c/td>\u003c/tr>\u003ctr>\u003ctd>3\u003c/td>\u003ctd>Сидорова\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Orders\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">order_id\u003c/th>\u003cth scope=\"col\">customer_id\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>101\u003c/td>\u003ctd>1\u003c/td>\u003c/tr>\u003ctr>\u003ctd>102\u003c/td>\u003ctd>9\u003c/td>\u003c/tr>\u003ctr>\u003ctd>103\u003c/td>\u003ctd class=\"case-null\">NULL\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003c/div>",
    "assignment": [
      "Найдите проблемные строки в таблице Orders.",
      "Объясните, как восстановить ссылочную целостность и предотвратить повторение ошибки, если удалять историю заказов нельзя."
    ],
    "oralAnswer": "Проблемные строки — заказы №102 и №103. В заказе №102 указан несуществующий customer_id = 9, а в заказе №103 стоит NULL, хотя покупатель обязателен. Удалять заказы нельзя, поэтому сначала по первичным документам выясняют реальных покупателей и обновляют customer_id в строках 102 и 103. После очистки ставят ограничения NOT NULL и внешний ключ REFERENCES Customers(customer_id) ON DELETE RESTRICT, а также включают PRAGMA foreign_keys = ON, чтобы новые заказы без существующего клиента отклонялись и нельзя было удалить клиента с заказами.",
    "note": "",
    "targetSchema": "Customers 1:N Orders; Orders.customer_id INTEGER NOT NULL REFERENCES Customers(customer_id) ON DELETE RESTRICT.",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Customers(customer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE LegacyOrders(order_id INTEGER PRIMARY KEY, customer_id INTEGER);\nINSERT INTO Customers VALUES (1,'Иванов'),(2,'Петров'),(3,'Сидорова');\nINSERT INTO LegacyOrders VALUES (101,1),(102,9),(103,NULL);\nSELECT o.order_id FROM LegacyOrders o LEFT JOIN Customers c USING(customer_id) WHERE c.customer_id IS NULL ORDER BY o.order_id;\nBEGIN;\nUPDATE LegacyOrders SET customer_id=2 WHERE order_id=102;\nUPDATE LegacyOrders SET customer_id=3 WHERE order_id=103;\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES Customers ON DELETE RESTRICT);\nINSERT INTO Orders SELECT order_id,customer_id FROM LegacyOrders;\nDROP TABLE LegacyOrders;\nCOMMIT;\nSELECT * FROM Orders ORDER BY order_id;",
    "href": "topic-09.html#situation-04"
  },
  {
    "id": "05",
    "title": "Списки в заказе (1НФ)",
    "topic": "Нормализация и ключи",
    "condition": "В таблице Orders список товаров и соответствующих количеств записан через запятую в одной строке, а ФИО клиента хранится прямо в заказах.",
    "figureTitle": "На рисунке — ненормализованная таблица Orders",
    "figureHtml": "\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Orders\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">order_id\u003c/th>\u003cth scope=\"col\">customer\u003c/th>\u003cth scope=\"col\">product_ids\u003c/th>\u003cth scope=\"col\">quantities\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>101\u003c/td>\u003ctd>Иванов\u003c/td>\u003ctd>10, 11\u003c/td>\u003ctd>2, 1\u003c/td>\u003c/tr>\u003ctr>\u003ctd>102\u003c/td>\u003ctd>Петров\u003c/td>\u003ctd>11\u003c/td>\u003ctd>3\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>",
    "assignment": [
      "Определите, какая нормальная форма нарушена.",
      "Предложите структуру, где каждая позиция хранится отдельно, а ФИО клиента и названия товаров не дублируются в заказах."
    ],
    "oralAnswer": "Нарушена первая нормальная форма (1НФ), потому что в полях product_ids и quantities записаны списки значений в одной ячейке вместо неделимых (атомарных) значений. Чтобы привести базу в порядок, выделяем четыре таблицы: справочник Customers(customer_id PK, full_name), справочник Products(product_id PK, product_name), заказы Orders(order_id PK, customer_id FK) и таблицу позиций OrderItems(order_id FK, product_id FK, quantity, PRIMARY KEY(order_id, product_id)). Тогда заказ 101 раскладывается на две отдельные строки позиций (101, 10, 2) и (101, 11, 1), а ФИО и названия товаров не дублируются.",
    "note": "",
    "targetSchema": "Customers 1:N Orders 1:N OrderItems N:1 Products; каждая позиция — отдельная строка в OrderItems.",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Customers(customer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Products(product_id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES Customers);\nCREATE TABLE OrderItems(order_id INTEGER NOT NULL REFERENCES Orders, product_id INTEGER NOT NULL REFERENCES Products, quantity INTEGER NOT NULL CHECK(quantity>0), PRIMARY KEY(order_id,product_id));\nINSERT INTO Customers VALUES (1,'Иванов'),(2,'Петров');\nINSERT INTO Products VALUES (10,'Клавиатура'),(11,'Мышь');\nINSERT INTO Orders VALUES (101,1),(102,2);\nINSERT INTO OrderItems VALUES (101,10,2),(101,11,1),(102,11,3);\nSELECT order_id,full_name,name,quantity FROM Orders JOIN Customers USING(customer_id) JOIN OrderItems USING(order_id) JOIN Products USING(product_id) ORDER BY order_id,product_id;",
    "href": "topic-09.html#situation-05"
  },
  {
    "id": "06",
    "title": "Частичная зависимость в составном ключе (2НФ)",
    "topic": "Нормализация и ключи",
    "condition": "Для таблицы OrderItems задан составной первичный ключ (order_id, product_id). Известно, что название товара зависит только от product_id.",
    "figureTitle": "На рисунке — таблица OrderItems и заданная зависимость",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">OrderItems · PK (order_id, product_id)\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">order_id\u003c/th>\u003cth scope=\"col\">product_id\u003c/th>\u003cth scope=\"col\">product_name\u003c/th>\u003cth scope=\"col\">quantity\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>101\u003c/td>\u003ctd>10\u003c/td>\u003ctd>Клавиатура\u003c/td>\u003ctd>2\u003c/td>\u003c/tr>\u003ctr>\u003ctd>102\u003c/td>\u003ctd>10\u003c/td>\u003ctd>Клавиатура\u003c/td>\u003ctd>1\u003c/td>\u003c/tr>\u003ctr>\u003ctd>101\u003c/td>\u003ctd>11\u003c/td>\u003ctd>Мышь\u003c/td>\u003ctd>1\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Заданная зависимость\u003c/p>\u003ccode>product_id -&gt; product_name\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Определите нарушение нормальной формы.",
      "Выполните декомпозицию до 2НФ, сохранив сведения о количестве."
    ],
    "oralAnswer": "Схема нарушает вторую нормальную форму (2НФ), потому что неключевой столбец product_name зависит только от части составного ключа (order_id, product_id), а именно от product_id. Из-за этого слово «Клавиатура» повторяется в каждом заказе с этим товаром. Чтобы перейти ко 2НФ, выносим товары в таблицу Products(product_id PK, product_name), а в OrderItems оставляем только (order_id, product_id, quantity) с составным ключом PRIMARY KEY(order_id, product_id) и внешними ключами — количество зависит от всего ключа целиком.",
    "note": "",
    "targetSchema": "Products(product_id PK, product_name) 1:N OrderItems(order_id, product_id, quantity, PK(order_id, product_id)).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Products(product_id INTEGER PRIMARY KEY, product_name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY);\nCREATE TABLE OrderItems(order_id INTEGER NOT NULL REFERENCES Orders, product_id INTEGER NOT NULL REFERENCES Products, quantity INTEGER NOT NULL CHECK(quantity>0), PRIMARY KEY(order_id,product_id));\nINSERT INTO Products VALUES (10,'Клавиатура'),(11,'Мышь');\nINSERT INTO Orders VALUES (101),(102);\nINSERT INTO OrderItems VALUES (101,10,2),(102,10,1),(101,11,1);\nSELECT order_id,product_id,product_name,quantity FROM OrderItems JOIN Products USING(product_id) ORDER BY order_id,product_id;",
    "href": "topic-09.html#situation-06"
  },
  {
    "id": "07",
    "title": "Транзитивная зависимость (3НФ)",
    "topic": "Нормализация и ключи",
    "condition": "В таблице Employees единственным потенциальным ключом является employee_id. При этом department_id определяет department_name, а employee_id определяет department_id.",
    "figureTitle": "На рисунке — таблица Employees и функциональные зависимости",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Employees\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">employee_id\u003c/th>\u003cth scope=\"col\">employee_name\u003c/th>\u003cth scope=\"col\">department_id\u003c/th>\u003cth scope=\"col\">department_name\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>1\u003c/td>\u003ctd>Иванов\u003c/td>\u003ctd>10\u003c/td>\u003ctd>Склад\u003c/td>\u003c/tr>\u003ctr>\u003ctd>2\u003c/td>\u003ctd>Петров\u003c/td>\u003ctd>10\u003c/td>\u003ctd>Склад\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Заданные зависимости\u003c/p>\u003ccode>employee_id -&gt; employee_name, department_id\ndepartment_id -&gt; department_name\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Укажите, какую нормальную форму нарушает схема.",
      "Исправьте структуру и объясните аномалию обновления."
    ],
    "oralAnswer": "Схема нарушает третью нормальную форму (3НФ), потому что неключевой атрибут department_name зависит от первичного ключа employee_id транзитивно — через другой неключевой атрибут department_id. Из-за этого возникает аномалия обновления: при переименовании отдела №10 нужно менять «Склад» во всех строках его сотрудников, и если пропустить хоть одну строку, база станет противоречивой. Чтобы привести схему к 3НФ, выносим отделы в таблицу Departments(department_id PK, department_name), а в Employees оставляем только внешний ключ department_id — теперь название отдела меняется в одной строке.",
    "note": "",
    "targetSchema": "Departments(department_id PK, department_name) 1:N Employees(employee_id PK, employee_name, department_id FK).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Departments(department_id INTEGER PRIMARY KEY, department_name TEXT NOT NULL);\nCREATE TABLE Employees(employee_id INTEGER PRIMARY KEY, employee_name TEXT NOT NULL, department_id INTEGER NOT NULL REFERENCES Departments);\nINSERT INTO Departments VALUES (10,'Склад');\nINSERT INTO Employees VALUES (1,'Иванов',10),(2,'Петров',10);\nUPDATE Departments SET department_name='Главный склад' WHERE department_id=10;\nSELECT employee_id,department_name FROM Employees JOIN Departments USING(department_id) ORDER BY employee_id;",
    "href": "topic-09.html#situation-07"
  },
  {
    "id": "08",
    "title": "Ошибки в ограничениях и типах (ISBN и цена)",
    "topic": "Ограничения и целостность",
    "condition": "Нужно хранить обязательную положительную цену книги с точностью до копеек и обязательный уникальный ISBN. В приведённом фрагменте DDL есть ошибки.",
    "figureTitle": "На рисунке — фрагмент DDL с ошибками",
    "figureHtml": "\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Фрагмент DDL\u003c/p>\u003ccode>CREATE TABLE Books (\n  book_id INTEGER PRIMARY KEY,\n  isbn TEXT UNIQUE,\n  title TEXT NOT NULL,\n  price INTEGER DEFAULT 0 CHECK(price &gt; 0)\n);\u003c/code>\u003c/div>",
    "assignment": [
      "Найдите ошибки в приведённом определении таблицы.",
      "Запишите исправленные определения проблемных столбцов."
    ],
    "oralAnswer": "В коде две ошибки. Первая: у столбца isbn указано UNIQUE, но забыто NOT NULL, поэтому таблица примет книгу без ISBN (NULL), хотя по условию он обязателен. Вторая: у цены стоит DEFAULT 0 вместе с проверкой CHECK(price > 0) — значение по умолчанию противоречит ограничению и вызовет ошибку при вставке без указания цены. Исправляем определения: isbn TEXT NOT NULL UNIQUE и price_kopecks INTEGER NOT NULL CHECK(price_kopecks > 0) (хранение в целых копейках, без DEFAULT 0).",
    "note": "",
    "targetSchema": "Books(book_id INTEGER PRIMARY KEY, isbn TEXT NOT NULL UNIQUE, title TEXT NOT NULL, price_kopecks INTEGER NOT NULL CHECK(typeof(price_kopecks)='integer' AND price_kopecks > 0)).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Books(book_id INTEGER PRIMARY KEY, isbn TEXT NOT NULL UNIQUE, title TEXT NOT NULL, price_kopecks INTEGER NOT NULL CHECK(typeof(price_kopecks)='integer' AND price_kopecks>0));\nINSERT INTO Books VALUES (1,'9780000000001','SQL',1099);\nSELECT isbn,printf('%d.%02d',price_kopecks/100,price_kopecks%100) AS price FROM Books;",
    "href": "topic-09.html#situation-08"
  },
  {
    "id": "09",
    "title": "Неверное соединение и подсчёт заказов",
    "topic": "Запросы SELECT и JOIN",
    "condition": "По двум таблицам нужно вывести всех покупателей и число их заказов, включая покупателей без заказов. На рисунке даны таблицы и ошибочный запрос.",
    "figureTitle": "На рисунке — данные и запрос с ошибками",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Customers\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">customer_id\u003c/th>\u003cth scope=\"col\">full_name\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>1\u003c/td>\u003ctd>Иванов\u003c/td>\u003c/tr>\u003ctr>\u003ctd>2\u003c/td>\u003ctd>Петров\u003c/td>\u003c/tr>\u003ctr>\u003ctd>3\u003c/td>\u003ctd>Сидорова\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Orders\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">order_id\u003c/th>\u003cth scope=\"col\">customer_id\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>101\u003c/td>\u003ctd>1\u003c/td>\u003c/tr>\u003ctr>\u003ctd>102\u003c/td>\u003ctd>1\u003c/td>\u003c/tr>\u003ctr>\u003ctd>103\u003c/td>\u003ctd>2\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Запрос\u003c/p>\u003ccode>SELECT c.customer_id, COUNT(*)\nFROM Customers c INNER JOIN Orders o\n  ON o.customer_id = c.customer_id\nGROUP BY c.customer_id;\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните две ошибки в запросе.",
      "Исправьте запрос и укажите результат для данных на рисунке."
    ],
    "oralAnswer": "Первая ошибка: INNER JOIN оставляет только тех покупателей, у которых есть заказы, и теряет Сидорову (customer_id = 3). Вторая ошибка: если просто заменить INNER JOIN на LEFT JOIN, то COUNT(*) посчитает строку с NULL справа за единицу вместо нуля. Поэтому ставим LEFT JOIN Orders o ON o.customer_id = c.customer_id и считаем COUNT(o.order_id), потому что функция COUNT по конкретному полю пропускает NULL. На данных рисунка запрос вернёт: 1 — 2, 2 — 1, 3 — 0.",
    "note": "",
    "targetSchema": "SELECT c.customer_id, COUNT(o.order_id) FROM Customers c LEFT JOIN Orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id;",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Customers(customer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES Customers);\nINSERT INTO Customers VALUES (1,'Иванов'),(2,'Петров'),(3,'Сидорова');\nINSERT INTO Orders VALUES (101,1),(102,1),(103,2);\nSELECT c.customer_id, COUNT(o.order_id) AS orders FROM Customers c LEFT JOIN Orders o USING(customer_id) GROUP BY c.customer_id ORDER BY c.customer_id;",
    "href": "topic-09.html#situation-09"
  },
  {
    "id": "10",
    "title": "Восстановление структуры записей студентов",
    "topic": "Нормализация и ключи",
    "condition": "Один студент может записаться на несколько курсов, курс имеет нескольких студентов, повторная запись того же студента на тот же курс запрещена.",
    "figureTitle": "На рисунке — фрагмент таблиц с данными",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Students\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">student_id\u003c/th>\u003cth scope=\"col\">full_name\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>1\u003c/td>\u003ctd>Иванов\u003c/td>\u003c/tr>\u003ctr>\u003ctd>2\u003c/td>\u003ctd>Петров\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Courses\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">course_id\u003c/th>\u003cth scope=\"col\">title\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>10\u003c/td>\u003ctd>SQL\u003c/td>\u003c/tr>\u003ctr>\u003ctd>11\u003c/td>\u003ctd>Python\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Enrollments\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">student_id\u003c/th>\u003cth scope=\"col\">course_id\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>1\u003c/td>\u003ctd>10\u003c/td>\u003c/tr>\u003ctr>\u003ctd>1\u003c/td>\u003ctd>11\u003c/td>\u003c/tr>\u003ctr>\u003ctd>2\u003c/td>\u003ctd>10\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003c/div>",
    "assignment": [
      "Восстановите первичные и внешние ключи, мощности связей и ограничения по фрагменту таблиц.",
      "Покажите определение ключа и ссылок на SQL для таблицы Enrollments."
    ],
    "oralAnswer": "Между Students и Courses действует связь многие ко многим (M:N), раскрытая через таблицу Enrollments: Students 1:N Enrollments и Courses 1:N Enrollments. Первичные ключи справочников — student_id в Students и course_id в Courses. В Enrollments оба столбца обязательны (NOT NULL), являются внешними ключами (REFERENCES Students и REFERENCES Courses) и образуют составной первичный ключ PRIMARY KEY(student_id, course_id). Такой ключ разрешает студенту 1 записаться на курсы 10 и 11, но запретит повторно добавить пару (1, 10).",
    "note": "",
    "targetSchema": "Enrollments(student_id INTEGER NOT NULL REFERENCES Students(student_id), course_id INTEGER NOT NULL REFERENCES Courses(course_id), PRIMARY KEY(student_id, course_id)).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Students(student_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Courses(course_id INTEGER PRIMARY KEY, title TEXT NOT NULL);\nCREATE TABLE Enrollments(student_id INTEGER NOT NULL REFERENCES Students, course_id INTEGER NOT NULL REFERENCES Courses, PRIMARY KEY(student_id,course_id));\nINSERT INTO Students VALUES (1,'Иванов'),(2,'Петров');\nINSERT INTO Courses VALUES (10,'SQL'),(11,'Python');\nINSERT INTO Enrollments VALUES (1,10),(1,11),(2,10);\nSELECT student_id,course_id FROM Enrollments ORDER BY student_id,course_id;",
    "href": "topic-09.html#situation-10"
  },
  {
    "id": "11",
    "title": "Составной ключ и повтор позиции",
    "topic": "Нормализация и ключи",
    "condition": "Одна книга может встретиться в разных продажах, но в одной продаже должна быть только одна строка для каждой книги; количество хранится в этой строке. На рисунке показаны позиции и выбранный ключ.",
    "figureTitle": "На рисунке — таблица SaleItems и выбранный ключ",
    "figureHtml": "\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">SaleItems · выбран PK(book_id)\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">sale_id\u003c/th>\u003cth scope=\"col\">book_id\u003c/th>\u003cth scope=\"col\">quantity\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>101\u003c/td>\u003ctd>10\u003c/td>\u003ctd>2\u003c/td>\u003c/tr>\u003ctr>\u003ctd>102\u003c/td>\u003ctd>10\u003c/td>\u003ctd>1\u003c/td>\u003c/tr>\u003ctr>\u003ctd>101\u003c/td>\u003ctd>10\u003c/td>\u003ctd>1\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, почему выбранный ключ PK(book_id) неверен.",
      "Укажите, какие строки нарушают правило и как его обеспечить."
    ],
    "oralAnswer": "Ключ PK(book_id) неверен, потому что делает book_id уникальным во всей таблице и запрещает одной и той же книге встречаться даже в разных продажах (101 и 102). На рисунке правило нарушают первая строка (101, 10, 2) и третья строка (101, 10, 1) — одна книга записана дважды в одном чеке 101. Чтобы исправить таблицу, нужно объединить дублирующиеся строки для пары (101, 10) (например, просуммировать количество после сверки с данными) и задать составной первичный ключ PRIMARY KEY(sale_id, book_id) с внешними ключами на Sales и Books.",
    "note": "",
    "targetSchema": "SaleItems(sale_id NOT NULL REFERENCES Sales, book_id NOT NULL REFERENCES Books, quantity NOT NULL CHECK(quantity > 0), PRIMARY KEY(sale_id, book_id)).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Sales(sale_id INTEGER PRIMARY KEY);\nCREATE TABLE Books(book_id INTEGER PRIMARY KEY);\nCREATE TABLE SaleItems(sale_id INTEGER NOT NULL REFERENCES Sales, book_id INTEGER NOT NULL REFERENCES Books, quantity INTEGER NOT NULL CHECK(quantity>0), PRIMARY KEY(sale_id,book_id));\nINSERT INTO Sales VALUES (101),(102);\nINSERT INTO Books VALUES (10);\nWITH legacy(sale_id,book_id,quantity) AS (VALUES (101,10,2),(102,10,1),(101,10,1))\nINSERT INTO SaleItems SELECT sale_id,book_id,SUM(quantity) FROM legacy GROUP BY sale_id,book_id;\nSELECT * FROM SaleItems ORDER BY sale_id,book_id;",
    "href": "topic-09.html#situation-11"
  },
  {
    "id": "12",
    "title": "Внешний ключ на стороне многих (отдел и сотрудники)",
    "topic": "Нормализация и ключи",
    "condition": "Один отдел содержит много сотрудников, каждый сотрудник относится к одному обязательному отделу. На схеме внешний ключ размещён в Departments.employee_id.",
    "figureTitle": "На рисунке — ошибочное размещение внешнего ключа",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Departments\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">Поле\u003c/th>\u003cth scope=\"col\">Роль / ссылка\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>department_id\u003c/td>\u003ctd>PK\u003c/td>\u003c/tr>\u003ctr>\u003ctd>department_name\u003c/td>\u003ctd>\u003c/td>\u003c/tr>\u003ctr>\u003ctd>employee_id\u003c/td>\u003ctd>FK → Employees\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Employees\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">Поле\u003c/th>\u003cth scope=\"col\">Роль\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>employee_id\u003c/td>\u003ctd>PK\u003c/td>\u003c/tr>\u003ctr>\u003ctd>employee_name\u003c/td>\u003ctd>\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, почему схема не отражает правило предметной области.",
      "Предложите исправление."
    ],
    "oralAnswer": "Схема не отражает правило, потому что внешний ключ поставлен на стороне «один», а не на стороне «многие». Когда employee_id хранится в таблице отделов, один отдел может сослаться только на одного сотрудника, а одного и того же сотрудника можно указать в нескольких отделах. Чтобы исправить схему, убираем employee_id из Departments и переносим внешний ключ department_id в таблицу Employees с ограничением NOT NULL, чтобы каждый сотрудник обязательно относился ровно к одному существующему отделу.",
    "note": "",
    "targetSchema": "Departments(department_id PK, department_name) 1:N Employees(employee_id PK, employee_name, department_id NOT NULL FK).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Departments(department_id INTEGER PRIMARY KEY, department_name TEXT NOT NULL);\nCREATE TABLE Employees(employee_id INTEGER PRIMARY KEY, employee_name TEXT NOT NULL, department_id INTEGER NOT NULL REFERENCES Departments);\nINSERT INTO Departments VALUES (1,'Склад');\nINSERT INTO Employees VALUES (1,'Иванов',1),(2,'Петров',1);\nSELECT department_name,COUNT(employee_id) FROM Departments LEFT JOIN Employees USING(department_id) GROUP BY department_id;",
    "href": "topic-09.html#situation-12"
  },
  {
    "id": "13",
    "title": "Связь M:N сведена к одному курсу",
    "topic": "Нормализация и ключи",
    "condition": "Студент может изучать несколько курсов, каждый курс посещают разные студенты. На рисунке каждому студенту назначен только один столбец course_id.",
    "figureTitle": "На рисунке — связь M:N сведена к одному курсу",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Students\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">Поле\u003c/th>\u003cth scope=\"col\">Роль / ссылка\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>student_id\u003c/td>\u003ctd>PK\u003c/td>\u003c/tr>\u003ctr>\u003ctd>full_name\u003c/td>\u003ctd>\u003c/td>\u003c/tr>\u003ctr>\u003ctd>course_id\u003c/td>\u003ctd>FK → Courses\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Courses\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">Поле\u003c/th>\u003cth scope=\"col\">Роль\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>course_id\u003c/td>\u003ctd>PK\u003c/td>\u003c/tr>\u003ctr>\u003ctd>title\u003c/td>\u003ctd>\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, что теряется в таком решении.",
      "Восстановите связь и запретите повторное зачисление на один курс."
    ],
    "oralAnswer": "В таком решении теряется возможность записать студента более чем на один курс: в строке таблицы Students есть место только для одного course_id. На самом деле здесь связь многие ко многим (M:N). Чтобы восстановить её, убираем course_id из Students и создаём промежуточную таблицу Enrollments(student_id, course_id) с внешними ключами на Students и Courses и составным первичным ключом PRIMARY KEY(student_id, course_id), который не допустит повторного зачисления студента на тот же курс.",
    "note": "",
    "targetSchema": "Students 1:N Enrollments(student_id FK, course_id FK, PK(student_id, course_id)) N:1 Courses.",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Students(student_id INTEGER PRIMARY KEY);\nCREATE TABLE Courses(course_id INTEGER PRIMARY KEY);\nCREATE TABLE Enrollments(student_id INTEGER NOT NULL REFERENCES Students, course_id INTEGER NOT NULL REFERENCES Courses, PRIMARY KEY(student_id,course_id));\nINSERT INTO Students VALUES (1),(2);\nINSERT INTO Courses VALUES (10),(11);\nINSERT INTO Enrollments VALUES (1,10),(1,11),(2,10);\nSELECT student_id,COUNT(*) FROM Enrollments GROUP BY student_id ORDER BY student_id;",
    "href": "topic-09.html#situation-13"
  },
  {
    "id": "14",
    "title": "Каскадное удаление истории продаж",
    "topic": "Ограничения и целостность",
    "condition": "Историю продаж нельзя терять при удалении карточки покупателя. На рисунке в цепочке внешних ключей задано каскадное удаление ON DELETE CASCADE.",
    "figureTitle": "На рисунке — каскадное удаление истории",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Цепочка удаления\u003c/p>\u003ccode>Buyers PK buyer_id\n  &lt;- Sales.buyer_id FK ON DELETE CASCADE\n       &lt;- SaleItems.sale_id FK ON DELETE CASCADE\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Команда\u003c/p>\u003ccode>DELETE FROM Buyers WHERE buyer_id = 1;\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, что произойдёт при выполнении команды DELETE FROM Buyers WHERE buyer_id = 1;.",
      "Расскажите, как изменить схему и организовать прекращение работы с покупателем."
    ],
    "oralAnswer": "При включённом контроле внешних ключей команда DELETE FROM Buyers WHERE buyer_id = 1 удалит покупателя 1, а вместе с ним по цепочке каскадно удалит все его продажи из Sales и все позиции этих продаж из SaleItems — история продаж будет потеряна. Чтобы защитить историю, меняем ON DELETE CASCADE в Sales.buyer_id на ON DELETE RESTRICT, запрещая удаление покупателя с продажами. А для прекращения работы вводим флаг активности (например, is_active = 0) и триггером запрещаем оформлять новые продажи на неактивного покупателя.",
    "note": "",
    "targetSchema": "Sales.buyer_id REFERENCES Buyers(buyer_id) ON DELETE RESTRICT + флаг Buyers.is_active и триггер проверки активности.",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)));\nCREATE TABLE Sales(sale_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL REFERENCES Buyers ON DELETE CASCADE);\nCREATE TABLE SaleItems(item_id INTEGER PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES Sales ON DELETE CASCADE);\nINSERT INTO Buyers(buyer_id) VALUES (1);\nINSERT INTO Sales VALUES (101,1);\nINSERT INTO SaleItems VALUES (1001,101);\nBEGIN;\nDELETE FROM Buyers WHERE buyer_id=1;\nSELECT (SELECT COUNT(*) FROM Buyers),(SELECT COUNT(*) FROM Sales),(SELECT COUNT(*) FROM SaleItems);\nROLLBACK;\nBEGIN;\nCREATE TABLE SalesNew(sale_id INTEGER PRIMARY KEY, buyer_id INTEGER NOT NULL REFERENCES Buyers ON DELETE RESTRICT);\nCREATE TABLE SaleItemsNew(item_id INTEGER PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES SalesNew ON DELETE CASCADE);\nINSERT INTO SalesNew SELECT sale_id,buyer_id FROM Sales;\nINSERT INTO SaleItemsNew SELECT item_id,sale_id FROM SaleItems;\nDROP TABLE SaleItems;\nDROP TABLE Sales;\nALTER TABLE SalesNew RENAME TO Sales;\nALTER TABLE SaleItemsNew RENAME TO SaleItems;\nCREATE TRIGGER sales_require_active_buyer_on_insert\nBEFORE INSERT ON Sales\nWHEN EXISTS (\n  SELECT 1 FROM Buyers WHERE buyer_id = NEW.buyer_id AND is_active = 0\n)\nBEGIN\n  SELECT RAISE(ABORT, 'Покупатель неактивен');\nEND;\nCREATE TRIGGER sales_require_active_buyer_on_reassignment\nBEFORE UPDATE OF buyer_id ON Sales\nWHEN NEW.buyer_id IS NOT OLD.buyer_id\n  AND EXISTS (\n    SELECT 1 FROM Buyers WHERE buyer_id = NEW.buyer_id AND is_active = 0\n  )\nBEGIN\n  SELECT RAISE(ABORT, 'Покупатель неактивен');\nEND;\nUPDATE Buyers SET is_active=0 WHERE buyer_id=1;\nCOMMIT;\nSELECT buyer_id,is_active,sale_id,item_id FROM Buyers JOIN Sales USING(buyer_id) JOIN SaleItems USING(sale_id);",
    "href": "topic-09.html#situation-14"
  },
  {
    "id": "15",
    "title": "Индекс и физическая независимость данных",
    "topic": "Транзакции, индексы и представления",
    "condition": "Администратор добавил индекс idx_sales_date по столбцу sold_on, но сохранил таблицы, столбцы и запрос приложения без изменений.",
    "figureTitle": "На рисунке — фрагмент кода до и после добавления индекса",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">До изменения\u003c/p>\u003ccode>SELECT sale_id, sold_on FROM Sales\nWHERE sold_on &gt;= DATE &#x27;2026-01-01&#x27;;\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Изменение\u003c/p>\u003ccode>CREATE INDEX idx_sales_date ON Sales(sold_on);\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">После изменения\u003c/p>\u003ccode>Запрос приложения и столбцы Sales сохранены.\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Назовите вид независимости данных, который иллюстрирует это изменение.",
      "Объясните, гарантирует ли индекс порядок SELECT и ускорение каждого запроса."
    ],
    "oralAnswer": "Это физическая независимость данных: изменился внутренний способ доступа к строкам (появился индекс), а логическая схема таблицы Sales и текст запроса в приложении остались прежними. Индекс не гарантирует порядок строк в результате — сортировку всегда нужно задавать явно через ORDER BY. Также индекс не гарантирует ускорение любого запроса: он не поможет, если запрос фильтрует по другому столбцу, применяет функцию к полю или выбирает почти всю таблицу.",
    "note": "",
    "targetSchema": "Индекс idx_sales_date ON Sales(sold_on); сортировка — только через ORDER BY.",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Sales(sale_id INTEGER PRIMARY KEY, sold_on TEXT NOT NULL);\nINSERT INTO Sales VALUES (1,'2025-12-31'),(2,'2026-01-01'),(3,'2026-01-02');\nCREATE INDEX idx_sales_date ON Sales(sold_on);\nEXPLAIN QUERY PLAN SELECT sale_id,sold_on FROM Sales WHERE sold_on>='2026-01-01';\nSELECT sale_id,sold_on FROM Sales WHERE sold_on>='2026-01-01' ORDER BY sold_on,sale_id;",
    "href": "topic-09.html#situation-15"
  },
  {
    "id": "16",
    "title": "Логическая независимость и представление Buyers",
    "topic": "Транзакции, индексы и представления",
    "condition": "Приложение использует запрос SELECT buyer_id, full_name, city FROM Buyers. Проектировщик разделил таблицу Buyers на две: BuyersCore и BuyerAddresses.",
    "figureTitle": "На рисунке — разделение таблицы Buyers",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">До изменения\u003c/p>\u003ccode>Buyers(buyer_id PK, full_name, city)\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">После изменения\u003c/p>\u003ccode>BuyersCore(buyer_id PK, full_name)\nBuyerAddresses(buyer_id FK, city)\nПрежний запрос обращается к Buyers.\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, что нужно предусмотреть, чтобы прежний запрос продолжал работать.",
      "Укажите, какое условие предотвращает размножение строк при соединении."
    ],
    "oralAnswer": "Чтобы прежний запрос чтения продолжал работать (логическая независимость данных), создаём представление CREATE VIEW Buyers AS SELECT c.buyer_id, c.full_name, a.city FROM BuyersCore c LEFT JOIN BuyerAddresses a USING(buyer_id). LEFT JOIN нужен, чтобы не потерять покупателей без адреса. А чтобы строки одного покупателя не размножались при соединении, на поле BuyerAddresses.buyer_id должно стоять ограничение уникальности (PRIMARY KEY или UNIQUE) — не более одного адреса на покупателя.",
    "note": "",
    "targetSchema": "BuyersCore 1:0..1 BuyerAddresses(buyer_id PK/FK, city); VIEW Buyers через LEFT JOIN.",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE BuyersCore(buyer_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE BuyerAddresses(buyer_id INTEGER PRIMARY KEY REFERENCES BuyersCore, city TEXT NOT NULL);\nCREATE VIEW Buyers AS SELECT c.buyer_id,c.full_name,a.city FROM BuyersCore c LEFT JOIN BuyerAddresses a USING(buyer_id);\nINSERT INTO BuyersCore VALUES (1,'Иванов'),(2,'Петров');\nINSERT INTO BuyerAddresses VALUES (1,'Москва');\nSELECT buyer_id,full_name,city FROM Buyers ORDER BY buyer_id;",
    "href": "topic-09.html#situation-16"
  },
  {
    "id": "17",
    "title": "Связь 1:1 без уникальности (пропуска)",
    "topic": "Ограничения и целостность",
    "condition": "Каждому сотруднику разрешён не более чем один действующий пропуск, каждый пропуск относится к одному сотруднику. В таблице Passes есть обязательный внешний ключ employee_id, но нет UNIQUE.",
    "figureTitle": "На рисунке — схема и строки таблицы Passes",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Employees\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">Поле\u003c/th>\u003cth scope=\"col\">Роль\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>employee_id\u003c/td>\u003ctd>PK\u003c/td>\u003c/tr>\u003ctr>\u003ctd>full_name\u003c/td>\u003ctd>\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Passes\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">Поле\u003c/th>\u003cth scope=\"col\">Ограничения\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>pass_id\u003c/td>\u003ctd>PK\u003c/td>\u003c/tr>\u003ctr>\u003ctd>employee_id\u003c/td>\u003ctd>FK NOT NULL (UNIQUE отсутствует)\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Passes — фрагмент строк\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">pass_id\u003c/th>\u003cth scope=\"col\">employee_id\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>1\u003c/td>\u003ctd>10\u003c/td>\u003c/tr>\u003ctr>\u003ctd>2\u003c/td>\u003ctd>10\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, почему схема допускает выдачу нескольких пропусков одному сотруднику.",
      "Укажите, какое ограничение нужно добавить."
    ],
    "oralAnswer": "Внешний ключ FK проверяет только существование сотрудника в Employees, но не запрещает повторять один и тот же employee_id в разных строках таблицы Passes — поэтому у сотрудника 10 смогли появиться пропуска 1 и 2. Если таблица хранит только текущие пропуска, добавляем ограничение UNIQUE(employee_id). Если же хранится и история закрытых пропусков со столбцом active (0/1), ставим уникальный частичный индекс CREATE UNIQUE INDEX one_active_pass ON Passes(employee_id) WHERE active = 1.",
    "note": "",
    "targetSchema": "UNIQUE(employee_id) для текущих пропусков либо частичный индекс WHERE active = 1 при хранении истории.",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Employees(employee_id INTEGER PRIMARY KEY, full_name TEXT NOT NULL);\nCREATE TABLE Passes(pass_id INTEGER PRIMARY KEY, employee_id INTEGER NOT NULL REFERENCES Employees, active INTEGER NOT NULL CHECK(active IN (0,1)));\nCREATE UNIQUE INDEX one_active_pass ON Passes(employee_id) WHERE active=1;\nINSERT INTO Employees VALUES (10,'Иванов');\nINSERT INTO Passes VALUES (1,10,0),(2,10,1);\nSELECT pass_id FROM Passes WHERE employee_id=10 AND active=1;",
    "href": "topic-09.html#situation-17"
  },
  {
    "id": "18",
    "title": "NULL проходит проверку CHECK",
    "topic": "Ограничения и целостность",
    "condition": "Для поля количества задано ограничение quantity INTEGER CHECK(quantity > 0). СУБД отклонила -1, но приняла NULL.",
    "figureTitle": "На рисунке — ограничение CHECK и результат вставок",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Ограничение\u003c/p>\u003ccode>quantity INTEGER CHECK(quantity &gt; 0)\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Результат вставки\u003c/p>\u003ccode>quantity = 2    -&gt; принято\nquantity = -1   -&gt; ошибка CHECK\nquantity = NULL -&gt; принято\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, почему СУБД приняла NULL.",
      "Расскажите, как запретить отсутствующее количество и проверить уже сохранённые строки."
    ],
    "oralAnswer": "Ограничение CHECK отклоняет запись только тогда, когда проверка даёт явную ложь (FALSE). Выражение NULL > 0 возвращает неизвестный результат (UNKNOWN), поэтому CHECK пропускает такую строку. Чтобы запретить пустое количество, к столбцу нужно обязательно добавить NOT NULL: quantity INTEGER NOT NULL CHECK(quantity > 0). Уже сохранённые в старой таблице записи до переноса проверяют запросом SELECT * FROM LegacyItems WHERE quantity IS NULL OR quantity \u003c= 0 и исправляют по документам.",
    "note": "",
    "targetSchema": "Items(id INTEGER PRIMARY KEY, quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity > 0)).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE LegacyItems(id INTEGER PRIMARY KEY, quantity INTEGER CHECK(quantity>0));\nINSERT INTO LegacyItems VALUES (1,2),(2,NULL);\nSELECT id FROM LegacyItems WHERE quantity IS NULL OR quantity\u003c=0;\nCREATE TABLE Items(id INTEGER PRIMARY KEY, quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity>0));\nBEGIN;\nUPDATE LegacyItems SET quantity=1 WHERE id=2;\nINSERT INTO Items SELECT id,quantity FROM LegacyItems;\nDROP TABLE LegacyItems;\nCOMMIT;\nSELECT * FROM Items ORDER BY id;",
    "href": "topic-09.html#situation-18"
  },
  {
    "id": "19",
    "title": "DEFAULT не запрещает ошибочный статус",
    "topic": "Ограничения и целостность",
    "condition": "В таблице Orders столбец status объявлен как TEXT DEFAULT 'new'. Пользователь вставил status = 'donee', и строка сохранилась. По правилам допустимы только статусы new и closed, а значение обязательно.",
    "figureTitle": "На рисунке — определение поля и вставка с опечаткой",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Определение\u003c/p>\u003ccode>status TEXT DEFAULT &#x27;new&#x27;\u003c/code>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Вставка\u003c/p>\u003ccode>INSERT INTO Orders(order_id, status)\nVALUES (101, &#x27;donee&#x27;);\nРезультат: строка сохранена.\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, почему DEFAULT не защитил данные от опечатки.",
      "Предложите правильное определение столбца и порядок исправления уже сохранённой записи."
    ],
    "oralAnswer": "DEFAULT подставляет 'new' только тогда, когда столбец status вообще не указан в INSERT. Поскольку пользователь явно передал значение 'donee', DEFAULT не применился, а список допустимых статусов ничем не проверялся. Для защиты нужно добавить NOT NULL и проверку домена CHECK: status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'closed')). Уже сохранённую опечатку сначала сверяют и правят через UPDATE, а затем переносят данные в таблицу с ограничением.",
    "note": "",
    "targetSchema": "status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'closed')).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE LegacyOrders(order_id INTEGER PRIMARY KEY, status TEXT DEFAULT 'new');\nINSERT INTO LegacyOrders VALUES (101,'donee');\nSELECT order_id FROM LegacyOrders WHERE status IS NULL OR status NOT IN ('new','closed');\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY, status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','closed')));\nBEGIN;\nUPDATE LegacyOrders SET status='closed' WHERE order_id=101 AND status='donee';\nINSERT INTO Orders SELECT order_id,status FROM LegacyOrders;\nDROP TABLE LegacyOrders;\nCOMMIT;\nINSERT INTO Orders(order_id) VALUES (102);\nSELECT * FROM Orders ORDER BY order_id;",
    "href": "topic-09.html#situation-19"
  },
  {
    "id": "20",
    "title": "Фильтр агрегата в WHERE вместо HAVING",
    "topic": "Запросы SELECT и JOIN",
    "condition": "Нужно вывести покупателей, у которых сумма заказов строго больше 1000. На рисунке дана таблица Sales и неверный запрос.",
    "figureTitle": "На рисунке — таблица Sales и запрос с фильтром в WHERE",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Sales\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">sale_id\u003c/th>\u003cth scope=\"col\">buyer_id\u003c/th>\u003cth scope=\"col\">amount\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>101\u003c/td>\u003ctd>1\u003c/td>\u003ctd>600\u003c/td>\u003c/tr>\u003ctr>\u003ctd>102\u003c/td>\u003ctd>1\u003c/td>\u003ctd>600\u003c/td>\u003c/tr>\u003ctr>\u003ctd>103\u003c/td>\u003ctd>2\u003c/td>\u003ctd>1000\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Запрос\u003c/p>\u003ccode>SELECT buyer_id, SUM(amount)\nFROM Sales\nWHERE SUM(amount) &gt; 1000\nGROUP BY buyer_id;\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните ошибку в запросе.",
      "Исправьте запрос и укажите результат по исходным данным."
    ],
    "oralAnswer": "Ошибка в том, что агрегатная функция SUM(amount) написана в WHERE. Предложение WHERE отбирает отдельные строки ещё до группировки GROUP BY, когда сумма по покупателю не вычислена, поэтому SQLite выдаёт ошибку. Условие на агрегат нужно перенести в HAVING, которое фильтрует уже сгруппированные итоги: SELECT buyer_id, SUM(amount) FROM Sales GROUP BY buyer_id HAVING SUM(amount) > 1000;. По исходным данным вернётся только покупатель 1 с суммой 1200, так как у покупателя 2 сумма равна ровно 1000, а нужно строго больше.",
    "note": "",
    "targetSchema": "SELECT buyer_id, SUM(amount) FROM Sales GROUP BY buyer_id HAVING SUM(amount) > 1000;",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Sales(sale_id INTEGER PRIMARY KEY,buyer_id INTEGER NOT NULL,amount INTEGER NOT NULL);\nINSERT INTO Sales VALUES (101,1,600),(102,1,600),(103,2,1000);\nSELECT buyer_id,SUM(amount) AS total FROM Sales GROUP BY buyer_id HAVING SUM(amount)>1000 ORDER BY buyer_id;",
    "href": "topic-09.html#situation-20"
  },
  {
    "id": "21",
    "title": "Ошибочное сравнение телефона с NULL",
    "topic": "Запросы SELECT и JOIN",
    "condition": "Нужно найти покупателей, у которых не указан телефон. На рисунке приведены таблица Buyers и запрос с ошибкой.",
    "figureTitle": "На рисунке — данные Buyers и сравнение = NULL",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Buyers\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">buyer_id\u003c/th>\u003cth scope=\"col\">phone\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>1\u003c/td>\u003ctd>+79990000001\u003c/td>\u003c/tr>\u003ctr>\u003ctd>2\u003c/td>\u003ctd class=\"case-null\">NULL\u003c/td>\u003c/tr>\u003ctr>\u003ctd>3\u003c/td>\u003ctd>&#x27;&#x27; (пустая строка)\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Запрос\u003c/p>\u003ccode>SELECT buyer_id FROM Buyers WHERE phone = NULL;\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, почему запрос не возвращает нужную строку.",
      "Исправьте запрос и объясните разницу между NULL и пустой строкой."
    ],
    "oralAnswer": "Сравнение phone = NULL всегда даёт неизвестный результат (UNKNOWN), а WHERE оставляет только строки с истинным условием, поэтому запрос не вернёт ничего. Для поиска отсутствующего значения пишут WHERE phone IS NULL — на этих данных вернётся покупатель №2. Пустая строка '' (покупатель №3) — это не NULL, а конкретное строковое значение нулевой длины; чтобы найти обе такие записи, пишут WHERE phone IS NULL OR phone = ''.",
    "note": "",
    "targetSchema": "SELECT buyer_id FROM Buyers WHERE phone IS NULL;",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Buyers(buyer_id INTEGER PRIMARY KEY, phone TEXT);\nINSERT INTO Buyers VALUES (1,'+79990000001'),(2,NULL),(3,'');\nSELECT buyer_id FROM Buyers WHERE phone IS NULL;\nSELECT buyer_id FROM Buyers WHERE phone='';\nSELECT buyer_id FROM Buyers WHERE phone IS NULL OR phone='' ORDER BY buyer_id;",
    "href": "topic-09.html#situation-21"
  },
  {
    "id": "22",
    "title": "Неустойчивая сортировка равных значений",
    "topic": "Запросы SELECT и JOIN",
    "condition": "Программа показывает две самые дорогие книги через ORDER BY price DESC LIMIT 2. Две книги имеют равную цену, и их порядок меняется.",
    "figureTitle": "На рисунке — таблица Books и запрос с LIMIT 2",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Books\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">book_id\u003c/th>\u003cth scope=\"col\">title\u003c/th>\u003cth scope=\"col\">price\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>1\u003c/td>\u003ctd>SQL\u003c/td>\u003ctd>900\u003c/td>\u003c/tr>\u003ctr>\u003ctd>2\u003c/td>\u003ctd>ER\u003c/td>\u003ctd>900\u003c/td>\u003c/tr>\u003ctr>\u003ctd>3\u003c/td>\u003ctd>HTML\u003c/td>\u003ctd>500\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Запрос\u003c/p>\u003ccode>SELECT book_id FROM Books\nORDER BY price DESC LIMIT 2;\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните, как получить воспроизводимый результат при равной цене.",
      "Укажите последовательность book_id для данных на рисунке."
    ],
    "oralAnswer": "Чтобы при равных ценах порядок строк не менялся случайно, в ORDER BY добавляют второй уникальный критерий — например, первичный ключ book_id: ORDER BY price DESC, book_id ASC LIMIT 2. Сначала строки выстроятся от большей цены к меньшей, а книги с ценой 900 упорядочатся по возрастанию book_id. Для данных на рисунке последовательность будет: сначала 1, затем 2.",
    "note": "",
    "targetSchema": "SELECT book_id FROM Books ORDER BY price DESC, book_id ASC LIMIT 2;",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Books(book_id INTEGER PRIMARY KEY,title TEXT NOT NULL,price INTEGER NOT NULL);\nINSERT INTO Books VALUES (1,'SQL',900),(2,'ER',900),(3,'HTML',500);\nSELECT book_id FROM Books ORDER BY price DESC,book_id ASC LIMIT 2;",
    "href": "topic-09.html#situation-22"
  },
  {
    "id": "23",
    "title": "UNION и потеря повторных регистраций",
    "topic": "Запросы SELECT и JOIN",
    "condition": "Есть два списка email участников мероприятий EventA и EventB. Нужно получить общий список всех регистраций с сохранением повторов. На рисунке используется UNION.",
    "figureTitle": "На рисунке — таблицы списков и запрос с UNION",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">EventA\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">email\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>a@x.ru\u003c/td>\u003c/tr>\u003ctr>\u003ctd>b@x.ru\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">EventB\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">email\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>b@x.ru\u003c/td>\u003c/tr>\u003ctr>\u003ctd>c@x.ru\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Запрос\u003c/p>\u003ccode>SELECT email FROM EventA\nUNION\nSELECT email FROM EventB;\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Укажите, какой оператор нужен для сохранения повторов.",
      "Назовите, сколько строк даст каждый из двух вариантов на данных рисунка."
    ],
    "oralAnswer": "Оператор UNION удаляет дубликаты, поэтому на данных рисунка он вернёт 3 строки: a@x.ru, b@x.ru и c@x.ru. Чтобы сохранить все повторные регистрации, нужен оператор UNION ALL, который просто склеивает результаты двух выборок без удаления совпадений. Вариант с UNION ALL вернёт 4 строки, и адрес b@x.ru появится дважды.",
    "note": "",
    "targetSchema": "SELECT email FROM EventA UNION ALL SELECT email FROM EventB;",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE EventA(email TEXT NOT NULL);\nCREATE TABLE EventB(email TEXT NOT NULL);\nINSERT INTO EventA VALUES ('a@x.ru'),('b@x.ru');\nINSERT INTO EventB VALUES ('b@x.ru'),('c@x.ru');\nSELECT email FROM EventA UNION SELECT email FROM EventB ORDER BY email;\nSELECT email FROM EventA UNION ALL SELECT email FROM EventB ORDER BY email;",
    "href": "topic-09.html#situation-23"
  },
  {
    "id": "24",
    "title": "Обновление всех строк (UPDATE без WHERE)",
    "topic": "Запросы SELECT и JOIN",
    "condition": "В базе данных SQLite таблица Orders содержит заказы с идентификаторами 101, 102 и 103 со статусом 'new'. Сотрудник хотел изменить статус только заказа №101 на 'closed', но выполнил команду без условия и изменил все заказы.",
    "figureTitle": "Дано в условии — таблица и выполненная команда",
    "figureHtml": "\u003cdiv class=\"case-figure-grid\">\u003cdiv class=\"case-table-card\">\u003cp class=\"case-table-title\">Orders (исходное состояние)\u003c/p>\u003cdiv class=\"practice-table-wrap\">\u003ctable class=\"practice-table\">\u003cthead>\u003ctr>\u003cth scope=\"col\">order_id\u003c/th>\u003cth scope=\"col\">status\u003c/th>\u003c/tr>\u003c/thead>\u003ctbody>\u003ctr>\u003ctd>101\u003c/td>\u003ctd>new\u003c/td>\u003c/tr>\u003ctr>\u003ctd>102\u003c/td>\u003ctd>new\u003c/td>\u003c/tr>\u003ctr>\u003ctd>103\u003c/td>\u003ctd>new\u003c/td>\u003c/tr>\u003c/tbody>\u003c/table>\u003c/div>\u003c/div>\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Выполненная команда\u003c/p>\u003ccode>UPDATE Orders SET status = &#x27;closed&#x27;;\u003c/code>\u003c/div>\u003c/div>",
    "assignment": [
      "Объясните причину ошибки и исправьте команду.",
      "Предложите способ проверить существование заказа перед обновлением.",
      "Объясните, что произойдёт при попытке обновить заказ №999, которого нет в таблице."
    ],
    "oralAnswer": "Ошибка возникла из-за отсутствия условия WHERE: без него UPDATE обновляет абсолютно все строки таблицы. Исправленная команда: UPDATE Orders SET status = 'closed' WHERE order_id = 101;. Перед изменением (или удалением) надёжнее выполнить SELECT * FROM Orders WHERE order_id = 101;, чтобы убедиться, что выбрана ровно нужная строка. При попытке обновить несуществующий заказ №999 команда отработает без ошибки, но изменит 0 строк (changes() вернёт 0).",
    "note": "",
    "targetSchema": "UPDATE Orders SET status = 'closed' WHERE order_id = 101;",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY,status TEXT NOT NULL);\nINSERT INTO Orders VALUES (101,'new'),(102,'new'),(103,'new');\nSELECT order_id,status FROM Orders WHERE order_id=101;\nUPDATE Orders SET status='closed' WHERE order_id=101;\nSELECT * FROM Orders ORDER BY order_id;\nUPDATE Orders SET status='closed' WHERE order_id=999;\nSELECT changes() AS affected_rows;",
    "href": "topic-09.html#situation-24"
  },
  {
    "id": "25",
    "title": "Представление (VIEW) для повторяемого отчёта",
    "topic": "Транзакции, индексы и представления",
    "condition": "Сотрудники каждый день выполняют один и тот же запрос, соединяющий приёмы, врачей и пациентов. Копирование запроса вручную приводит к ошибкам.",
    "figureTitle": "Дано в условии — повторяемый отчёт по трём таблицам",
    "figureHtml": "\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Схема отчёта\u003c/p>\u003ccode>Doctors(id, name) 1:N Visits(id, doctor_id, patient_id, recorded_on) N:1 Patients(id, full_name)\u003c/code>\u003c/div>",
    "assignment": [
      "Предложите объект базы данных для сохранения такого запроса.",
      "Объясните, как получать из него данные в нужном порядке."
    ],
    "oralAnswer": "Такой повторяемый SELECT нужно сохранить в виде представления (VIEW): CREATE VIEW VisitReport AS SELECT v.id, d.name, p.full_name, v.recorded_on FROM Visits v JOIN ... . Представление не копирует данные, а хранит текст запроса и при каждом обращении показывает свежие данные из таблиц. Чтобы получать строки в нужном порядке, ORDER BY указывают уже во внешнем запросе к представлению: SELECT * FROM VisitReport ORDER BY recorded_on DESC, id DESC;.",
    "note": "",
    "targetSchema": "CREATE VIEW VisitReport AS SELECT ...; SELECT * FROM VisitReport ORDER BY recorded_on DESC, id DESC;",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Doctors(doctor_id INTEGER PRIMARY KEY,full_name TEXT NOT NULL);\nCREATE TABLE Patients(patient_id INTEGER PRIMARY KEY,full_name TEXT NOT NULL);\nCREATE TABLE Visits(visit_id INTEGER PRIMARY KEY,doctor_id INTEGER NOT NULL REFERENCES Doctors,patient_id INTEGER NOT NULL REFERENCES Patients,seen_on TEXT NOT NULL);\nINSERT INTO Doctors VALUES (1,'Доктор А');\nINSERT INTO Patients VALUES (1,'Пациент А');\nINSERT INTO Visits VALUES (1,1,1,'2026-10-01'),(2,1,1,'2026-10-02');\nCREATE VIEW VisitReport AS SELECT v.visit_id,v.seen_on,d.full_name AS doctor,p.full_name AS patient FROM Visits v JOIN Doctors d USING(doctor_id) JOIN Patients p USING(patient_id);\nSELECT * FROM VisitReport ORDER BY seen_on DESC,visit_id DESC;",
    "href": "topic-09.html#situation-25"
  },
  {
    "id": "26",
    "title": "Индекс для ускорения поиска по дате",
    "topic": "Транзакции, индексы и представления",
    "condition": "В таблице накопилось много заказов. Пользователи часто ищут их по дате, и выборка стала выполняться медленнее.",
    "figureTitle": "Дано в условии — частый поиск в таблице заказов по дате",
    "figureHtml": "\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Таблица\u003c/p>\u003ccode>Orders(order_id PK, ordered_on, ...)\nПоиск: WHERE ordered_on &gt;= &#x27;2026-10-01&#x27; AND ordered_on &lt; &#x27;2026-11-01&#x27;\u003c/code>\u003c/div>",
    "assignment": [
      "Предложите объект базы данных для ускорения поиска по дате.",
      "Объясните, как его создание может повлиять на добавление и изменение записей."
    ],
    "oralAnswer": "Для ускорения поиска нужно создать индекс по столбцу с датой заказа: CREATE INDEX idx_orders_date ON Orders(ordered_on);. Индекс хранит даты в упорядоченном виде со ссылками на строки таблицы, поэтому вместо просмотра всех строк подряд SQLite сразу переходит к нужной дате или периоду. При этом индекс занимает дополнительное место, а при каждом INSERT, UPDATE столбца даты или DELETE база обязана обновлять ещё и индекс, поэтому запись может стать немного медленнее.",
    "note": "",
    "targetSchema": "CREATE INDEX idx_orders_date ON Orders(ordered_on);",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY,ordered_on TEXT NOT NULL);\nINSERT INTO Orders VALUES (1,'2026-10-01'),(2,'2026-10-02');\nCREATE INDEX idx_orders_date ON Orders(ordered_on);\nEXPLAIN QUERY PLAN SELECT order_id FROM Orders WHERE ordered_on='2026-10-02';\nSELECT order_id FROM Orders WHERE ordered_on='2026-10-02' ORDER BY order_id;",
    "href": "topic-09.html#situation-26"
  },
  {
    "id": "27",
    "title": "Два действия в одной транзакции",
    "topic": "Транзакции, индексы и представления",
    "condition": "В SQLite выполняются два связанных действия: добавление заказа и изменение его статуса. После первого действия обнаружена ошибка, а изменения ещё не зафиксированы.",
    "figureTitle": "Дано в условии — последовательность изменений",
    "figureHtml": "\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Сценарий\u003c/p>\u003ccode>1) INSERT INTO Orders(...) -- добавление заказа\n2) Ошибка до фиксации -&gt; изменения нужно отменить\n3) В штатном сценарии: INSERT + UPDATE -&gt; подтвердить\u003c/code>\u003c/div>",
    "assignment": [
      "Объясните, как выполнить оба действия в одной транзакции.",
      "Назовите команды для начала, подтверждения и отмены изменений."
    ],
    "oralAnswer": "Оба действия нужно объединить в одну транзакцию, чтобы они либо сохранились целиком, либо полностью отменились при сбое. Транзакцию начинают командой BEGIN (или BEGIN TRANSACTION), выполняют INSERT и UPDATE. Если ошибка возникла после добавления заказа до фиксации, выполняют ROLLBACK — база отменит вставку и вернётся в исходное состояние. Когда оба шага прошли успешно, изменения фиксируют командой COMMIT.",
    "note": "",
    "targetSchema": "BEGIN ... ROLLBACK (при ошибке) / BEGIN ... INSERT ... UPDATE ... COMMIT (при успехе).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY,status TEXT NOT NULL CHECK(status IN ('planned','completed')));\nBEGIN;\nINSERT INTO Orders VALUES (101,'planned');\nROLLBACK;\nSELECT COUNT(*) FROM Orders WHERE order_id=101;\nBEGIN;\nINSERT INTO Orders VALUES (101,'planned');\nUPDATE Orders SET status='completed' WHERE order_id=101 AND status='planned';\nCOMMIT;\nSELECT * FROM Orders WHERE order_id=101;",
    "href": "topic-09.html#situation-27"
  },
  {
    "id": "28",
    "title": "Ошибочный статус complete (ограничение CHECK)",
    "topic": "Ограничения и целостность",
    "condition": "В таблице заказов используются статусы planned, completed и canceled. Оператор ввёл значение complete, и заказ не попал в отчёт.",
    "figureTitle": "Дано в условии — допустимые статусы и опечатка",
    "figureHtml": "\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Опечатка\u003c/p>\u003ccode>Допустимо: &#x27;planned&#x27;, &#x27;completed&#x27;, &#x27;canceled&#x27;\nВведено:   &#x27;complete&#x27; -&gt; заказ выпал из WHERE status = &#x27;completed&#x27;\u003c/code>\u003c/div>",
    "assignment": [
      "Предложите способ ограничить допустимые статусы в таблице.",
      "Объясните, как исправить ошибочную запись."
    ],
    "oralAnswer": "Чтобы база не принимала опечатки, на столбец status ставят NOT NULL и ограничение домена CHECK: status TEXT NOT NULL CHECK(status IN ('planned', 'completed', 'canceled')). Чтобы исправить уже попавшую в таблицу запись, сначала находят строки с недопустимым статусом, подтверждают фактическое состояние заказа и исправляют его командой UPDATE Orders SET status = 'completed' WHERE order_id = ...;. После очистки данных строки переносят в таблицу с CHECK.",
    "note": "",
    "targetSchema": "Orders(order_id INTEGER PRIMARY KEY, status TEXT NOT NULL CHECK(status IN ('planned', 'completed', 'canceled'))).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE LegacyOrders(order_id INTEGER PRIMARY KEY,status TEXT);\nINSERT INTO LegacyOrders VALUES (101,'complete'),(102,'planned');\nSELECT order_id,status FROM LegacyOrders WHERE status IS NULL OR status NOT IN ('planned','completed','canceled');\nBEGIN;\nUPDATE LegacyOrders SET status='completed' WHERE order_id=101 AND status='complete';\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY,status TEXT NOT NULL CHECK(status IN ('planned','completed','canceled')));\nINSERT INTO Orders SELECT order_id,status FROM LegacyOrders;\nDROP TABLE LegacyOrders;\nCOMMIT;\nSELECT order_id FROM Orders WHERE status='completed';",
    "href": "topic-09.html#situation-28"
  },
  {
    "id": "29",
    "title": "Календарный интервал за октябрь 2026",
    "topic": "Запросы SELECT и JOIN",
    "condition": "Даты заказов хранятся текстом в формате YYYY-MM-DD. Нужно вывести заказы за октябрь 2026 года.",
    "figureTitle": "Дано в условии — формат даты и фильтр периода",
    "figureHtml": "\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Формат\u003c/p>\u003ccode>ordered_on TEXT в формате &#x27;YYYY-MM-DD&#x27;\nПримеры: &#x27;2026-09-30&#x27;, &#x27;2026-10-01&#x27;, &#x27;2026-10-31&#x27;, &#x27;2026-11-01&#x27;\u003c/code>\u003c/div>",
    "assignment": [
      "Укажите нижнюю включительную и верхнюю исключительную границы периода.",
      "Объясните, какие заказы попадут в результат."
    ],
    "oralAnswer": "Формат YYYY-MM-DD позволяет сравнивать даты по алфавиту так же точно, как по календарю: WHERE ordered_on >= '2026-10-01' AND ordered_on \u003c '2026-11-01'. Нижняя граница '2026-10-01' включается (>=), а верхняя '2026-11-01' исключается (\u003c). В результат попадут все заказы с 1 по 31 октября включительно (включая строки с возможным временем после даты), а заказы сентября и 1 ноября и позже в выборку не войдут.",
    "note": "",
    "targetSchema": "WHERE ordered_on >= '2026-10-01' AND ordered_on \u003c '2026-11-01'",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Orders(order_id INTEGER PRIMARY KEY,ordered_on TEXT NOT NULL);\nINSERT INTO Orders VALUES (1,'2026-09-30'),(2,'2026-10-01'),(3,'2026-10-31'),(4,'2026-11-01');\nSELECT order_id,ordered_on FROM Orders WHERE ordered_on>='2026-10-01' AND ordered_on\u003c'2026-11-01' ORDER BY ordered_on,order_id;",
    "href": "topic-09.html#situation-29"
  },
  {
    "id": "30",
    "title": "Подходящий тип данных для телефона",
    "topic": "Ограничения и целостность",
    "condition": "Разработчик выбрал целочисленный тип для телефона. Оказалось, что номера могут содержать знак «+» и начинаться с нуля.",
    "figureTitle": "Дано в условии — форматы телефонных номеров",
    "figureHtml": "\u003cdiv class=\"case-snippet\">\u003cp class=\"case-snippet-title\">Примеры номеров\u003c/p>\u003ccode>+79990001122   (содержит знак +)\n0991234567     (начинается с ведущего нуля)\u003c/code>\u003c/div>",
    "assignment": [
      "Выберите подходящий тип данных для хранения телефона.",
      "Объясните свой выбор."
    ],
    "oralAnswer": "Для телефона нужно выбрать текстовый тип TEXT (или VARCHAR), потому что телефон — это строковое обозначение, а не число для вычислений. Целочисленный тип INTEGER отбросит ведущие нули (099 станет 99) и не сохранит знак «+» или разделители. Если в старой таблице числа уже потеряли ведущие нули и плюс, простое преобразование типа их не вернёт — нужно восстановить номера из исходного источника.",
    "note": "",
    "targetSchema": "Contacts(contact_id INTEGER PRIMARY KEY, phone TEXT).",
    "sqlDemo": "PRAGMA foreign_keys = ON;\nCREATE TABLE Contacts(contact_id INTEGER PRIMARY KEY, phone TEXT NOT NULL);\nINSERT INTO Contacts VALUES (1,'+79990000001'),(2,'0123456789');\nSELECT contact_id,phone,typeof(phone) FROM Contacts ORDER BY contact_id;",
    "href": "topic-09.html#situation-30"
  }
];
