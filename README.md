# 🌌 Сингулярность / Singularity

![Скриншот 1](Screenshot_2026-11-10-06-19-45-51_40deb401b9ffe8e1df2f1cc5ba480b12.jpg)

[Русский](#русский) | [English](#english)

## Содержание

- **[Русский](#русский)**
  - [🌐 Концепция и Доступность](#-концепция-и-доступность)
  - [🛠 Основные возможности](#-основные-возможности)
    - [1. Текстовые заметки & База знаний (Wiki)](#1-текстовые-заметки--база-знаний-wiki)
    - [2. Табличные заметки & Урезанный Excel](#2-табличные-заметки--урезанный-excel)
    - [3. SQL-аналитика (SQLite движок)](#3-sql-аналитика-sqlite-движок)
    - [4. Проекты, Логи и ТРИЗ](#4-проекты-логи-и-триз)
    - [5. Чертежный модуль (Аналог AutoCAD R13)](#5-чертежный-модуль-аналог-autocad-r13)
    - [6. Онлайн-аналитика OLAP](#онлайн-аналитика-olap)
  - [🗄 Сборка Классик и синхронизация по сети](#-сборка-классик-и-синхронизация-по-сети)
- **[English](#english)**
  - [🌐 Concept & Accessibility](#-concept--accessibility)
  - [🛠 Key Features](#-key-features)
    - [1. Text Notes & Knowledge Base (Wiki)](#1-text-notes--knowledge-base-wiki)
    - [2. Table Notes & Lightweight Excel](#2-table-notes--lightweight-excel)
    - [3. SQL Analytics (SQLite Engine)](#3-sql-analytics-sqlite-engine)
    - [4. Projects, Logs, and TRIZ](#4-projects-logs-and-triz)
    - [5. Drawing Module (Early AutoCAD R13 Paradigm)](#5-drawing-module-early-autocad-r13-paradigm)
    - [6. OLAP - Online Analytics](#olap---online-analytics)
  - [🗄 Classic Build & Network Sync](#-classic-build--network-sync)

---

## Русский

**Сингулярность** — это универсальное cross-platform приложение «всё в одном» с гибким доступом для работы с данными, заметками, расчетами и чертежами. Программа объединяет текстовый редактор, урезанный Excel, SQL-движок, Канбан, ТРИЗ-модуль и CAD-систему.

### 🌐 Концепция и Доступность

<details>
<summary>Показать</summary>

* **Полная кроссплатформенность:** Работает онлайн, как веб-офлайн (PWA приложение), а также в виде отдельных сборок с диска устройства (APK для Android и EXE для Windows). Внутри APK и EXE используются свои изолированные WEB-окружения (WebView).
* **Локальное хранение:** Все данные хранятся в `localStorage` вашего браузера или WebView. Полная приватность — никаких внешних серверов. Имеется поддержка сервера в локальной сети.
* **Автономность:** При первом запуске библиотека SQL кэшируется для работы офлайн. Дашборды и Лог работают офлайн «из коробки».
* **Перенос данных:** Файл базы данных легко переносится между устройствами любым удобным способом (например, через облако).

</details>


---

### 🛠 Основные возможности

#### 1. Текстовые заметки & База знаний (Wiki)

<details>
<summary>Показать</summary>

* **Семантические связи:** Связывайте заметки по смыслу через Wiki-ссылки: `[[ссылка на другую заметку]]`.
* **Блочная структура:** Текст делится на блоки (абзацы). Нажмите на 6 точек слева от блока (или зажмите пальцем на телефоне), дождитесь подсветки и перетащите блок в нужное место.
* **Быстрое меню (`/` или `+`):** Нажмите `/` на ПК или кнопку `+` на телефоне в начале строки для вызова меню вставки блоков (таблицы, разделители, стили). Доступен быстрый поиск по меню.
* **Управление:** Кнопка **«+ Новая заметка»** на сайдбаре создает документ. Кнопка **«Удалить»** (с подтверждением) очищает заметки.
* **Экспорт:** Поддерживается выгрузка в форматы **Word** и **TXT**.

</details>

#### 2. Табличные заметки & Урезанный Excel

<details>
<summary>Показать</summary>

* **Управление строками и столбцами:** Копируйте/вставляйте строки кликом по номеру слева. Столбцы управляются через меню фильтров (кнопка «Стрелочка» в заголовке).
* **Перенос данных (ПК):** Сделайте ввод в ячейке неактивным, зажмите ЛКМ на пустом месте ячейки и перетащите её содержимое в другую.
* **Формулы:** Поддерживаются формулы в стиле Excel. Заголовки столбцов соответствуют буквам (A, B, C...). Формулы пишутся поячеечно (без растягивания диапазонов), что подходит для быстрых расчетов. Также в заголовках столбцов есть значки формул, по ним можно применять формулы целиком к столбцам.
* **Импорт/Экспорт Excel:** Поддерживается загрузка файлов `.xlsx` (первая строка обязательно должна быть заголовками) с сохранением и переносом формул.
* *Примечание:* Для обновления результатов формул и выравнивания ширины колонок после импорта нажмите на название заметки в сайдбаре.

</details>

#### 3. SQL-аналитика (SQLite движок)

<details>
<summary>Показать</summary>

* **Полноценный SQL:** К табличным заметкам можно применять SQL и сложные CTE-запросы.
* **Регистронезависимость для кириллицы:** Реализована кастомная функция `fold()` для обхода ограничений SQLite.
  * *Пример запроса:*
    ```sql
    SELECT s.Имя, s.Фамилия, w.Стаж 
    FROM Сотрудники s 
    LEFT JOIN "Опыт работы" w ON fold(s.Имя) = fold(w.Имя);
    ```
    *(Внимание: из-за внешнего обработчика функция fold() снижает скорость выполнения).*
* **Сохранение:** Запросы сохраняются вместе с базой данных. Результат можно экспортировать в новую табличную заметку или встроить таблицей в текстовую заметку.
* **OLAP-аналитика:** Кнопка **«Куб»** на сайдбаре открывает меню для построения OLAP-матриц на основе выбранных таблиц.

</details>

#### 4. Проекты, Логи и ТРИЗ

<details>
<summary>Показать</summary>

* **Канбан-доска:** Простая доска для контроля процессов, задач и фиксации важной информации.
* **Лог (Журнал действий):** Фиксирует все действия по времени (включая импорт). На оси времени строится **Диаграмма Ганта** от предыдущего события до текущего времени (красная черта). Лог можно выгружать.
* **Модуль ТРИЗ:** Инструмент для фиксации мыслительного процесса по АРИЗ и сохранения изобретательских идей. Требует понимания методологии ТРИЗ. Данные выводятся в Word, TXT или Excel (в файл общей базы при экспорте этот раздел не сохраняется).

</details>

#### 5. Чертежный модуль (Аналог AutoCAD R13)

<details>
<summary>Показать</summary>

* **Форматы:** Чертежи сохраняются/загружаются как координаты объектов в **JSON** или **DXF**. Экспорт доступен в **SVG** и **PNG** (с отступами в 2 единицы от рамки или крайних элементов).
* **Управление на ПК:** ПКМ — перемещение по холсту, ЛКМ — выделение объектов.
* **Управление на смартфоне:** Инструмент **«РАМКА»** переключает режим выделения или перемещения пальцем (допуск погрешности пальца 2.5 пункта).
* **Интерпретатор Автолиспа:** Позволяет описывать чертеж кодом (лисп-программой). Пример доступен по кнопке «Пример» в интерпретаторе. При замене команд (например, `PLINE` на `LINE`) результат чертежа изменится.
* **Свойства и Стили:** Функция **СВОЙ** изменяет свойства выделенной группы объектов. Функция **СТИЛЬ** задает стиль линии (для новых линий или для выделенной).

</details>

### Онлайн-аналитика OLAP
<details>
<summary>SQL: OLAP-запрос по дефицитам упаковки (ноябрь 2026)</summary>

```sql
-- 1. Поступления готовой продукции: все фасовщики одной таблицей

CREATE TEMP TABLE GP_ALL AS
SELECT 'З' AS Фасовщик, 10 AS Завод, Препарат, Партия, SUM(Сколько) AS СумСколько FROM "Поступления ГП З Ноябрь 2026" GROUP BY Препарат, Партия
UNION ALL 
SELECT 'А' AS Фасовщик, 30 AS Завод, Препарат, Партия, SUM(Сколько) AS СумСколько FROM "Поступления ГП А Ноябрь 2026" GROUP BY Препарат, Партия
UNION ALL 
SELECT 'Б' AS Фасовщик, 30 AS Завод, Препарат, Партия, SUM(Сколько) AS СумСколько FROM "Поступления ГП Б Ноябрь 2026" GROUP BY Препарат, Партия
UNION ALL 
SELECT 'В' AS Фасовщик, 30 AS Завод, Препарат, Партия, SUM(Сколько) AS СумСколько FROM "Поступления ГП В Ноябрь 2026" GROUP BY Препарат, Партия
UNION ALL 
SELECT 'Г' AS Фасовщик, 30 AS Завод, Препарат, Партия, SUM(Сколько) AS СумСколько FROM "Поступления ГП Г Ноябрь 2026" GROUP BY Препарат, Партия
UNION ALL 
SELECT 'Д' AS Фасовщик, 30 AS Завод, Препарат, Партия, SUM(Сколько) AS СумСколько FROM "Поступления ГП Д Ноябрь 2026" GROUP BY Препарат, Партия
UNION ALL 
SELECT 'Е' AS Фасовщик, 30 AS Завод, Препарат, Партия, SUM(Сколько) AS СумСколько FROM "Поступления ГП Е Ноябрь 2026" GROUP BY Препарат, Партия
UNION ALL 
SELECT 'Ж' AS Фасовщик, 30 AS Завод, Препарат, Партия, SUM(Сколько) AS СумСколько FROM "Поступления ГП Ж Ноябрь 2026" GROUP BY Препарат, Партия;

-- 2. Планы всех фасовщиков одной таблицей, с вычетом поставленной ГП

CREATE TEMP TABLE PLAN_ALL AS
SELECT 'З' AS Фасовщик, 10 AS Завод, s.Препарат, s.Количество AS План, s.Партия, s.Месяц, COALESCE(g.СумСколько, 0) AS Поставлено, COALESCE(s.Количество, 0) - COALESCE(g.СумСколько, 0) AS Осталось, s.ВМ, s.Сырье, s.Примечание
FROM "План З Ноябрь 2026" s
LEFT JOIN GP_ALL g ON g.Фасовщик = 'З' AND fold(s.Препарат) = fold(g.Препарат) AND s.Месяц = g.Партия
UNION ALL
SELECT 'А' AS Фасовщик, 30 AS Завод, s.Препарат, s.Количество AS План, s.Партия, s.Месяц, COALESCE(g.СумСколько, 0) AS Поставлено, COALESCE(s.Количество, 0) - COALESCE(g.СумСколько, 0) AS Осталось, s.ВМ, s.Сырье, s.Примечание
FROM "План А Ноябрь 2026" s
LEFT JOIN GP_ALL g ON g.Фасовщик = 'А' AND fold(s.Препарат) = fold(g.Препарат) AND s.Партия = g.Партия
UNION ALL
SELECT 'Б' AS Фасовщик, 30 AS Завод, s.Препарат, s.Количество AS План, s.Партия, s.Месяц, COALESCE(g.СумСколько, 0) AS Поставлено, COALESCE(s.Количество, 0) - COALESCE(g.СумСколько, 0) AS Осталось, s.ВМ, s.Сырье, s.Примечание
FROM "План Б Ноябрь 2026" s
LEFT JOIN GP_ALL g ON g.Фасовщик = 'Б' AND fold(s.Препарат) = fold(g.Препарат) AND s.Партия = g.Партия
UNION ALL
SELECT 'В' AS Фасовщик, 30 AS Завод, s.Препарат, s.Количество AS План, s.Партия, s.Месяц, COALESCE(g.СумСколько, 0) AS Поставлено, COALESCE(s.Количество, 0) - COALESCE(g.СумСколько, 0) AS Осталось, s.ВМ, s.Сырье, s.Примечание
FROM "План В Ноябрь 2026" s
LEFT JOIN GP_ALL g ON g.Фасовщик = 'В' AND fold(s.Препарат) = fold(g.Препарат) AND s.Партия = g.Партия
UNION ALL
SELECT 'Г' AS Фасовщик, 30 AS Завод, s.Препарат, s.Количество AS План, s.Партия, s.Месяц, COALESCE(g.СумСколько, 0) AS Поставлено, COALESCE(s.Количество, 0) - COALESCE(g.СумСколько, 0) AS Осталось, s.ВМ, s.Сырье, s.Примечание
FROM "План Г Ноябрь 2026" s
LEFT JOIN GP_ALL g ON g.Фасовщик = 'Г' AND fold(s.Препарат) = fold(g.Препарат) AND s.Партия = g.Партия
UNION ALL
SELECT 'Д' AS Фасовщик, 30 AS Завод, s.Препарат, s.Количество AS План, s.Партия, s.Месяц, COALESCE(g.СумСколько, 0) AS Поставлено, COALESCE(s.Количество, 0) - COALESCE(g.СумСколько, 0) AS Осталось, s.ВМ, s.Сырье, s.Примечание
FROM "План Д Ноябрь 2026" s
LEFT JOIN GP_ALL g ON g.Фасовщик = 'Д' AND fold(s.Препарат) = fold(g.Препарат) AND s.Партия = g.Партия
UNION ALL
SELECT 'Е' AS Фасовщик, 30 AS Завод, s.Препарат, s.Количество AS План, s.Партия, s.Месяц, COALESCE(g.СумСколько, 0) AS Поставлено, COALESCE(s.Количество, 0) - COALESCE(g.СумСколько, 0) AS Осталось, s.ВМ, s.Сырье, s.Примечание
FROM "План Е Ноябрь 2026" s
LEFT JOIN GP_ALL g ON g.Фасовщик = 'Е' AND fold(s.Препарат) = fold(g.Препарат) AND s.Партия = g.Партия
UNION ALL
SELECT 'Ж' AS Фасовщик, 30 AS Завод, s.Препарат, s.Количество AS План, s.Партия, s.Месяц, COALESCE(g.СумСколько, 0) AS Поставлено, COALESCE(s.Количество, 0) - COALESCE(g.СумСколько, 0) AS Осталось, s.ВМ, s.Сырье, s.Примечание
FROM "План Ж Ноябрь 2026" s
LEFT JOIN GP_ALL g ON g.Фасовщик = 'Ж' AND fold(s.Препарат) = fold(g.Препарат) AND s.Партия = g.Партия;

-- 3. Факт: план × нормы. Строки без найденной нормы НЕ теряются (норма 0, пометка)

CREATE TEMP TABLE FACT AS
SELECT IIF(p.Фасовщик = 'З', 'Отчёт З', 'Основной') AS Отчёт,
       p.Фасовщик, p.Завод, p.Препарат, p.Месяц, p.Партия, p.План, p.Поставлено, p.Осталось,
       COALESCE(s.КраткийТекстОбъекта, '(норма не найдена)') AS Компонент,
       COALESCE(s."Норма на 1 шт.", 0) AS "Норма на 1 шт.",
       IIF(COALESCE(p.Осталось, 0) > 0, COALESCE(p.Осталось, 0) * COALESCE(s."Норма на 1 шт.", 0), 0) AS Нужно,
       p.ВМ, p.Сырье, p.Примечание,
       (SELECT w.Описание FROM "Препараты - описание типа и цели применения" w
         WHERE fold(p.Препарат) LIKE fold('%' || w.НазПреп || '%') LIMIT 1) AS Описание
FROM PLAN_ALL p
LEFT JOIN (SELECT DISTINCT Завод, "Название материала", КраткийТекстОбъекта, "Норма на 1 шт." FROM "НормыСиМ") s
       ON fold(p.Препарат) = fold(s."Название материала") AND s.Завод = p.Завод;

-- 4. Складские снапшоты: по одному значению на компонент (без размножения по строкам)

CREATE TEMP TABLE UNISK AS
SELECT 'З' AS Фасовщик, "Название материала", ИтогСальдо FROM "Склад 10 от 01.11.2026"
UNION ALL SELECT 'А' AS Фасовщик, "Название материала", ИтогСальдо FROM "Склад А 01.11.2026"
UNION ALL SELECT 'Б' AS Фасовщик, "Название материала", ИтогСальдо FROM "Склад Б 01.11.2026"
UNION ALL SELECT 'В' AS Фасовщик, "Название материала", ИтогСальдо FROM "Склад В 01.11.2026"
UNION ALL SELECT 'Г' AS Фасовщик, "Название материала", ИтогСальдо FROM "Склад Г 01.11.2026"
UNION ALL SELECT 'Д' AS Фасовщик, "Название материала", ИтогСальдо FROM "Склад Д 01.11.2026"
UNION ALL SELECT 'Е' AS Фасовщик, "Название материала", ИтогСальдо FROM "Склад Е 01.11.2026"
UNION ALL SELECT 'Ж' AS Фасовщик, "Название материала", ИтогСальдо FROM "Склад Ж 01.11.2026";

CREATE TEMP TABLE SK_FAS AS
SELECT Фасовщик, "Название материала", SUM(ИтогСальдо) AS Сальдо
FROM UNISK GROUP BY Фасовщик, "Название материала";

CREATE TEMP TABLE SK_CS AS
SELECT "Название материала", SUM(ИтогСальдо) AS Сальдо
FROM "Склад ЦС 01.11.2026" GROUP BY "Название материала";

CREATE TEMP TABLE SK_PF AS
SELECT "Название материала", SUM(ИтогСальдо) AS Сальдо
FROM "Склад 113 от 01.11.2026" GROUP BY "Название материала";

-- 5. Потребность всего по (фасовщик, компонент): один агрегат вместо самосоединений (декартова произведения)

CREATE TEMP TABLE AGG_KF AS
SELECT Отчёт, Фасовщик, Компонент, SUM(Нужно) AS Нужно_Всего, COUNT(*) AS Строк
FROM FACT GROUP BY Отчёт, Фасовщик, Компонент;

-- 6. Остаток фасовщика по компоненту (одна строка на пару)

CREATE TEMP TABLE DEF_KF AS
SELECT k.Отчёт, k.Фасовщик, k.Компонент, k.Нужно_Всего, k.Строк,
       COALESCE(sk.Сальдо, 0) AS "Склад фасовщика",
       COALESCE(sk.Сальдо, 0) - k.Нужно_Всего AS "Остаток фасовщика"
FROM AGG_KF k
LEFT JOIN SK_FAS sk ON k.Фасовщик = sk.Фасовщик AND fold(k.Компонент) = fold(sk."Название материала");

-- 7. Общий дефицит по компоненту, склад ЦС и «Итого ЦС» (по одной строке на компонент)

CREATE TEMP TABLE DEF_K AS
SELECT Отчёт, Компонент, SUM(MIN("Остаток фасовщика", 0)) AS Дефицит_Общ
FROM DEF_KF GROUP BY Отчёт, Компонент;

CREATE TEMP TABLE CS_K AS
SELECT d.Отчёт, d.Компонент,
       COALESCE(cs.Сальдо, 0) AS ЦС,
       COALESCE(cs.Сальдо, 0) + COALESCE(dk.Дефицит_Общ, 0) AS "Итого ЦС"
FROM (SELECT DISTINCT Отчёт, Компонент FROM DEF_KF) d
LEFT JOIN SK_CS cs ON fold(d.Компонент) = fold(cs."Название материала")
LEFT JOIN DEF_K dk ON dk.Отчёт = d.Отчёт AND fold(dk.Компонент) = fold(d.Компонент);

-- 8. Знаменатель распределения: общая потребность и число строк по компоненту (для Кимбелла)

CREATE TEMP TABLE AGG_K AS
SELECT Отчёт, Компонент, SUM(Нужно) AS Нужно_Общ, COUNT(*) AS Строк_Общ
FROM FACT GROUP BY Отчёт, Компонент;

-- 9. Итоговая таблица для OLAP. Зерно: Отчёт × Фасовщик × Компонент × Препарат × Месяц × Партия

CREATE TEMP TABLE OLAP_ДЕФИЦИТ AS
SELECT f.Отчёт, f.Фасовщик, f.Завод, f.Компонент, f.Препарат,
       f.Месяц AS "Период производства", f.Партия,
       f.Описание, f.ВМ, f.Сырье, f.Примечание, f."Норма на 1 шт.",
       f.План, f.Поставлено AS "Поставлено ГП", f.Осталось AS "Осталось ГП",
       f.Нужно AS "Потребность",
       dk.Нужно_Всего AS "Потребность всего",
       dk."Склад фасовщика", dk."Остаток фасовщика",
       ck.ЦС AS "Остаток ЦС", ck."Итого ЦС",
       -- Распределение по строкам (Кимбелл): доля строки в потребности компонента
       CASE WHEN dk."Остаток фасовщика" < 0 AND dk.Нужно_Всего > 0 AND f.Нужно > 0
            THEN dk."Остаток фасовщика" * f.Нужно / dk.Нужно_Всего
            WHEN dk."Остаток фасовщика" < 0
            THEN dk."Остаток фасовщика" / dk.Строк ELSE 0 END AS "Дефицит (распр.)",
       CASE WHEN ck.ЦС IS NOT NULL AND ak.Нужно_Общ > 0 AND f.Нужно > 0
            THEN ck.ЦС * f.Нужно / ak.Нужно_Общ
            ELSE COALESCE(ck.ЦС, 0) / ak.Строк_Общ END AS "ЦС (распр.)",
       CASE WHEN ck."Итого ЦС" IS NOT NULL AND ak.Нужно_Общ > 0 AND f.Нужно > 0
            THEN ck."Итого ЦС" * f.Нужно / ak.Нужно_Общ
            ELSE COALESCE(ck."Итого ЦС", 0) / ak.Строк_Общ END AS "Итого ЦС (распр.)"
FROM FACT f
LEFT JOIN DEF_KF dk ON f.Отчёт = dk.Отчёт AND f.Фасовщик = dk.Фасовщик AND fold(f.Компонент) = fold(dk.Компонент)
LEFT JOIN CS_K ck   ON f.Отчёт = ck.Отчёт AND fold(f.Компонент) = fold(ck.Компонент)
LEFT JOIN AGG_K ak  ON f.Отчёт = ak.Отчёт AND fold(f.Компонент) = fold(ak.Компонент);

SELECT * FROM OLAP_ДЕФИЦИТ;
```

</details>

### 🗄 Сборка Классик и синхронизация по сети

<details>
<summary>Показать</summary>

В папке проекта также есть сборка Сингулярность Классик (SingularityClassic.html) - это версия для старого оборудования, работы в старых браузерах. Проверена в Palemoon, а также в Safari на iPad 4. Целевая поддержка от версии windows 98 (IE 6). Программа полностью оффлайн, даже если раз открыта с хостинга, потом работает с выключенным интернетом, какое-то время. Поддерживаются методы хранения localstorage (современные браузеры) и userdata (старые браузеры). Сохранение и загрузка работают как по современным json-алгоритмам, так и по-старому, посимвольно (это дольше, но работает в старых браузерах).

Файлы Singularity.html и server.js представляют собой версию с развертыванием и синхронизацией в локальной сети через NodeJS. Для запуска сервера, в консоли NodeJS нужно ввести > node server.js, появятся сообщения о запуске сервера. Можно указать адрес сервера в PWA с любого устройства в сети и синхронизироваться с базой, новые заметки с разных устройств будут добавляться при синхронизации, удаленные заметки помечаются "могилкой".

</details>

---
---

## English

**Singularity** is a universal, cross-platform, "all-in-one" application with flexible access modes for managing data, notes, calculations, and drawings. The program combines a text editor, a lightweight Excel alternative, an SQL engine, a Kanban board, a TRIZ module, and a CAD system.

### 🌐 Concept & Accessibility

<details>
<summary>Show</summary>

* **True Cross-Platform:** Works online, web-offline (as a Progressive Web App - PWA), and natively from device storage (APK for Android, EXE for Windows). APK and EXE versions run in isolated web environments (WebView).
* **Local Storage:** All data is kept inside your browser's or WebView's `localStorage`. Complete privacy — no external servers. Support for a server on a local network is available.
* **Offline-First:** On the first launch, the SQL library is cached for offline use. Dashboards and Logs work offline out of the box.
* **Data Portability:** The database file can be transferred between devices using any preferred method (e.g., via cloud storage).

</details>


---

### 🛠 Key Features

#### 1. Text Notes & Knowledge Base (Wiki)

<details>
<summary>Show</summary>

* **Semantic Connections:** Connect notes using Wiki-links: `[[link to another note]]`.
* **Block-Based Structure:** Text is split into movable blocks. Click and hold the 6 dots on the left (or long-press on mobile) until highlighted, then drag and drop the block to rearrange.
* **Quick Insert Menu (`/` or `+`):** Type `/` on PC or press `+` on mobile at the start of a block to open the insertion menu (tables, dividers, styles). Features built-in search.
* **Management:** The **"+ New Note"** button on the sidebar creates documents. The red **"Delete"** button (with confirmation) deletes notes.
* **Export:** Supports exporting to **Word** and **TXT** files.

</details>

#### 2. Table Notes & Lightweight Excel

<details>
<summary>Show</summary>

* **Row & Column Management:** Copy/paste rows by clicking row numbers on the left. Manage columns (copy, insert left/right, clear, delete) using the arrow menu in the column header.
* **Data Transfer (PC):** Deactivate cell text input, click and hold LMB on empty space inside the cell, and drag its content to another cell.
* **Formulas:** Excel-like formulas are supported. Column headers represent letters (A, B, C...). Formulas are applied per cell (no range stretching), which is optimal for quick, small-scale calculations. There are also formula icons in the column headers, which allow you to apply formulas to entire columns.
* **Excel Import/Export:** Import `.xlsx` files (the first row must contain headers). Formulas are fully preserved during import/export.
* *Note:* To refresh formula results and auto-align column widths after importing, click the note's name in the sidebar.

</details>

#### 3. SQL Analytics (SQLite Engine)

<details>
<summary>Show</summary>

* **Full-fledged SQL:** Apply SQL and complex CTE queries directly to table notes.
* **Cyrillic Case Insensitivity:** Features a custom `fold()` function to overcome standard SQLite limitations.
  * *Query Example:*
    ```sql
    SELECT s.Имя, s.Фамилия, w.Стаж 
    FROM Сотрудники s 
    LEFT JOIN "Опыт работы" w ON fold(s.Имя) = fold(w.Имя);
    ```
    *(Note: Using the fold() function impacts query execution speed due to external processing).*
* **Persistence:** Saved queries are stored within the database. Results can be saved as a new table note or inserted as a table block into a text note.
* **OLAP Analytics:** The **"Cube"** button in the sidebar opens the OLAP analytics menu to generate multidimensional matrices from selected tables.

</details>

#### 4. Projects, Logs, and TRIZ

<details>
<summary>Show</summary>

* **Kanban Board:** A simple board to monitor workflows, track tasks, and pin important data.
* **Log (Action Journal):** Timestamps all actions (including data imports). A **Gantt Chart** is automatically plotted on the timeline from the previous event to the current time (marked by a red line). Logs can be exported.
* **TRIZ Module:** A workspace for structuring the thinking process via ARIZ algorithms and saving inventive ideas. Requires a prior understanding of TRIZ methodology. Data can be exported to Word, TXT, or Excel (not included in the main database backup).

</details>

#### 5. Drawing Module (Early AutoCAD R13 Paradigm)

<details>
<summary>Show</summary>

* **Formats:** Drawings are saved and loaded as object coordinate sets in **JSON** or **DXF** formats. Exporting is available in **SVG** and **PNG** (with 2-unit margins from the border frame or outermost elements).
* **PC Controls:** RMB to pan across the canvas, LMB to select objects.
* **Mobile Controls:** The **"FRAME"** tool toggles between selection and finger panning (features a 2.5-point touch tolerance).
* **AutoLISP-like Interpreter:** Allows defining drawings using LISP-like programming code. A preset is available via the "Example" button. Changing commands (e.g., `PLINE` to `LINE`) yields different drawing results.
* **Properties & Styles:** The **PROPS** function modifies properties of a selected object group. The **STYLE** function sets line styles (applies to new lines or changes currently selected ones).

</details>

### OLAP - Online Analytics
More on OLAP: An example of implementing a cube in SQL

<details>
<summary>Click to expand an example of a sequence of SQL queries</summary>

```sql
-- 1. Receipts of finished products: all packers in one table

CREATE TEMP TABLE GP_ALL AS
SELECT 'Z' AS Packer, 10 AS Plant, Product, Batch, SUM(Quantity) AS TotalQuantity FROM "GP Receipts Z November 2026" GROUP BY Product, Batch
UNION ALL
SELECT 'A' AS Packer, 30 AS Plant, Product, Batch, SUM(Quantity) AS TotalQuantity FROM "GP A Receipts November 2026" GROUP BY Product, Batch
UNION ALL
SELECT 'B' AS Packer, 30 AS Plant, Product, Batch, SUM(Quantity) AS TotalQuantity FROM "GP B Receipts November 2026" GROUP BY Product, Batch
UNION ALL
SELECT 'V' AS Packer, 30 AS Plant, Product, Batch, SUM(Quantity) AS TotalQuantity FROM "GP Incoming V November 2026" GROUP BY Product, Batch
UNION ALL
SELECT 'G' AS Packer, 30 AS Plant, Product, Batch, SUM(Quantity) AS TotalQuantity FROM "GP Incoming G November 2026" GROUP BY Product, Batch
UNION ALL
SELECT 'D' AS Packer, 30 AS Plant, Product, Batch, SUM(Quantity) AS TotalQuantity FROM "GP Receipts D November 2026" GROUP BY Product, Batch
UNION ALL
SELECT 'E' AS Packer, 30 AS Plant, Product, Batch, SUM(Quantity) AS TotalQuantity FROM "GP Receipts E November 2026" GROUP BY Product, Batch
UNION ALL
SELECT 'Zh' AS Packer, 30 AS Plant, Drug, Batch, SUM(Amount) AS TotalAmount FROM "GP Receipts Zh November 2026" GROUP BY Drug, Batch;

-- 2. Plans for all packers in one table, deducting the supplied GP

CREATE TEMP TABLE PLAN_ALL AS
SELECT 'Z' AS Packer, 10 AS Plant, s.Product, s.Quantity AS Plan, s.Batch, s.Month, COALESCE(g.Amount, 0) AS Delivered, COALESCE(s.Quantity, 0) - COALESCE(g.Amount, 0) AS Remaining, s.VM, s.Raw Material, s.Note
FROM "Plan Z November 2026" s
LEFT JOIN GP_ALL g ON g.Packer = 'Z' AND fold(s.Drug) = fold(g.Drug) AND s.Month = g.Party
UNION ALL
SELECT 'A' AS Packer, 30 AS Plant, s.Drug, s.Quantity AS Plan, s.Batch, s.Month, COALESCE(g.SumAmount, 0) AS Delivered, COALESCE(s.Quantity, 0) - COALESCE(g.SumAmount, 0) AS Remaining, s.VM, s.Raw Material, s.Note
FROM "Plan A November 2026" s
LEFT JOIN GP_ALL g ON g.Packer = 'A' AND fold(s.Drug) = fold(g.Drug) AND s.Batch = g.Party
UNION ALL
SELECT 'B' AS Packer, 30 AS Plant, s.Drug, s.Quantity AS Plan, s.Batch, s.Month, COALESCE(g.SumAmount, 0) AS Delivered, COALESCE(s.Quantity, 0) - COALESCE(g.SumAmount, 0) AS Remaining, s.VM, s.Raw Material, s.Note
FROM "Plan B November 2026" s
LEFT JOIN GP_ALL g ON g.Packer = 'B' AND fold(s.Drug) = fold(g.Drug) AND s.Batch = g.Party
UNION ALL
SELECT 'V' AS Packer, 30 AS Plant, s.Drug, s.Quantity AS Plan, s.Batch, s.Month, COALESCE(g.SumAmount, 0) AS Delivered, COALESCE(s.Quantity, 0) - COALESCE(g.SumAmount, 0) AS Remaining, s.VM, s.Raw Material, s.Note
FROM "Plan V November 2026" s
LEFT JOIN GP_ALL g ON g.Packer = 'V' AND fold(s.Drug) = fold(g.Drug) AND s.Batch = g.Party
UNION ALL
SELECT 'G' AS Packer, 30 AS Plant, s.Drug, s.Quantity AS Plan, s.Batch, s.Month, COALESCE(g.SumAmount, 0) AS Delivered, COALESCE(s.Quantity, 0) - COALESCE(g.SumAmount, 0) AS Remaining, s.VM, s.Raw Material, s.Note
FROM "Plan G November 2026" s
LEFT JOIN GP_ALL g ON g.Packer = 'G' AND fold(s.Product) = fold(g.Product) AND s.Batch = g.Party
UNION ALL
SELECT 'D' AS Packer, 30 AS Plant, s.Drug, s.Quantity AS Plan, s.Batch, s.Month, COALESCE(g.SumAmount, 0) AS Delivered, COALESCE(s.Quantity, 0) - COALESCE(g.SumAmount, 0) AS Remaining, s.VM, s.RawMaterial, s.Note
FROM "Plan D November 2026" s
LEFT JOIN GP_ALL g ON g.Packer = 'D' AND fold(s.Drug) = fold(g.Drug) AND s.Batch = g.Party
UNION ALL
SELECT 'E' AS Packer, 30 AS Plant, s.Drug, s.Quantity AS Plan, s.Batch, s.Month, COALESCE(g.SumAmount, 0) AS Delivered, COALESCE(s.Quantity, 0) - COALESCE(g.SumAmount, 0) AS Remaining, s.VM, s.Raw Material, s.Note
FROM "Plan E November 2026" s
LEFT JOIN GP_ALL g ON g.Packer = 'E' AND fold(s.Drug) = fold(g.Drug) AND s.Batch = g.Party
UNION ALL
SELECT 'Zh' AS Packer, 30 AS Plant, s.Drug, s.Quantity AS Plan, s.Batch, s.Month, COALESCE(g.SumAmount, 0) AS Delivered, COALESCE(s.Quantity, 0) - COALESCE(g.SumAmount, 0) AS Remaining, s.VM, s.Raw Material, s.Note
FROM "Plan Zh November 2026" s
LEFT JOIN GP_ALL g ON g.Packer = 'Zh' AND fold(s.Drug) = fold(g.Drug) AND s.Batch = g.Batch;

-- 3. Fact: plan × norms. Rows without a found norm are NOT lost (norm 0, note)

CREATE TEMP TABLE FACT AS
SELECT IIF(p.Packer = 'Z', 'Report Z', 'Main') AS Report
       p.Packer, p. Factory, p. Preparation, p. Month, p. Batch, p. Plan, p. Delivered, p.Left,
       COALESCE(s.ShortTextOfObject, '(no norm found)') AS Component,
       COALESCE(s."Norm per 1 pc", 0) AS "Norm per 1 pc",
       IIF(COALESCE(p.Left, 0) > 0, COALESCE(p.Left, 0) * COALESCE(s."Norm per 1 pc", 0), 0) AS Needed
       p.VM, p.Raw Material, p.Note,
       (SELECT w.Description FROM "Preparations - description of type and purpose of use" w
         WHERE fold(p.Preparation) LIKE fold('%' || w.NameOfPreparation || '%') LIMIT 1) AS Description
FROM PLAN_ALL p
LEFT JOIN (SELECT DISTINCT Factory, "Material Name", Short Text of Object, "Standard per 1 unit" FROM "Standards for SI") s
       ON fold(p.Drug) = fold(s."Material Name") AND s.Factory = p.Factory;

-- 4. Warehouse snapshots: one value per component (without line‑by‑line replication)

CREATE TEMP TABLE UNISK AS
SELECT 'Z' AS Packer, "Name of material", TotaLsaldo FROM "Warehouse 10 dated 11/01/2026"
UNION ALL SELECT 'A' AS Packer, "Name of material", TotaLsaldo FROM "Warehouse A 11/01/2026"
UNION ALL SELECT 'B' AS Packer, "Name of material", TotaLsaldo FROM "Warehouse B 11/01/2026"
UNION ALL SELECT 'V' AS Packer, "Name of material", TotaLsaldo FROM "Warehouse V 11/01/2026"
UNION ALL SELECT 'G' AS Packer, "Name of material", TotaLsaldo FROM "Warehouse G 11/01/2026"
UNION ALL SELECT 'D' AS Packer, "Name of material", TotaLsaldo FROM "Warehouse D 11/01/2026"
UNION ALL SELECT 'E' AS Packer, "Material name", Total amount FROM "Warehouse E 11/01/2026"
UNION ALL SELECT 'Zh' AS Packer, "Material name", Total amount FROM "Warehouse Zh 11/01/2026";

CREATE TEMP TABLE SK_FAS AS
SELECT Packer, "Material Name", SUM(TotalBalance) AS Balance
FROM UNISK GROUP BY Packer, "Material Name";

CREATE TEMP TABLE SK_CS AS
SELECT "Material Name", SUM(TotalBalance) AS Balance
FROM "CS Warehouse 01.11.2026" GROUP BY "Material Name";

-- Warehouse 113 is for semi-finished products, but it is not used any further here

CREATE TEMP TABLE SK_PF AS
SELECT "Material Name", SUM(TotalBalance) AS Balance
FROM "Warehouse 113 dated 01.11.2026" GROUP BY "Material Name";

-- 5. Total requirement by (packer, component): one aggregate instead of self-joins (Cartesian product)

CREATE TEMP TABLE AGG_KF AS
SELECT Report, Packer, Component, SUM(Need) AS Need_Total, COUNT(*) AS Rows
FROM FACT GROUP BY Report, Packer, Component;

-- 6. Packer balance by component (one row per pair)

CREATE TEMP TABLE DEF_KF AS
SELECT k.Report, k.Packer, k.Component, k.Need_Total, k.Lines,
       COALESCE(sk.Balance, 0) AS "Packer warehouse",
       COALESCE(sk.Balance, 0) - k.Need_Total AS "Packer Balance"
FROM AGG_KF k
LEFT JOIN SK_FAS sk ON k.Packer = sk.Packer AND fold(k.Component) = fold(sk."Material Name");

-- 7. Total deficit by component, CS warehouse, and "CS Total" (one row per component)

CREATE TEMP TABLE DEF_K AS
SELECT Report, Component, SUM(MIN("Filler Balance", 0)) AS Deficit_Total
FROM DEF_KF GROUP BY Report, Component;

CREATE TEMP TABLE CS_K AS
SELECT d.Report, d.Component,
       COALESCE(cs.Balance, 0) AS CS,
       COALESCE(cs.Balance, 0) + COALESCE(dk.Deficit_Obsh, 0) AS "Total CS"
FROM (SELECT DISTINCT Report, Component FROM DEF_KF) d
LEFT JOIN SK_CS cs ON fold(d.Component) = fold(cs."Material Name")
LEFT JOIN DEF_K dk ON dk.Report = d.Report AND fold(dk.Component) = fold(d.Component);

-- 8. Denominator of the distribution: total demand and the number of rows per component (for Kimbell)

CREATE TEMP TABLE AGG_K AS
SELECT Report, Component, SUM(Need) AS Need_Total, COUNT(*) AS Lines_Total
FROM FACT GROUP BY Report, Component;

-- 9. Final table for OLAP. Grain: Report × Packer × Component × Drug × Month × Batch

-- CS here stands for central warehouse

CREATE TEMP TABLE OLAP_DEFICIT AS
SELECT f.Report, f.Packer, f.Factory, f.Component, f.Drug,
       f.Month AS “Production Period”, f. Batch
       f.Description, f.VM, f.Raw materials, f.Note, f."Norm per 1 unit",
       f.Plan, f.Delivered AS "Delivered finished product", f.Remaining AS "Remaining finished product",
       f.Need AS "Requirement",
       dk.Need_Total AS "Total requirement",
       dk."Packer's warehouse", dk."Packer's Remainder",
       ck.CS AS "CS Remainder", ck."Total CS",
       -- Distribution by lines (Kimbell): the share of the line in the component's requirement
       CASE WHEN dk."Packer's Remainder" < 0 AND dk.Required_Total > 0 AND f.Required > 0
            THEN dk."Packer's Remainder" * f.Required / dk.Required_Total
            WHEN dk.“Packer’s Remainder” < 0
            THEN dk.“Packer’s Remainder” / dk.Rows ELSE 0 END AS “Deficit (distribution)”,
       CASE WHEN ck.CS IS NOT NULL AND ak.Need_Total > 0 AND f.Need > 0
            THEN ck.CS * f.Need / ak.Need_Total
            ELSE COALESCE(ck.CS, 0) / ak.Строк_Общ END AS "CS (distrib.)",
       CASE WHEN ck."Total CS" IS NOT NULL AND ak.Need_Total > 0 AND f.Need > 0
            THEN ck."Total CS" * f.Need / ak.Need_Total
            ELSE COALESCE(ck."Total CS", 0) / ak.Rows_Total END AS "Total CS (distrib.)"
FROM FACT f
LEFT JOIN DEF_KF dk ON f.Report = dk.Report AND f.Packer = dk.Packer AND fold(f.Component) = fold(dk.Component)
LEFT JOIN CS_K ck   ON f.Report = ck.Report AND fold(f.Component) = fold(ck.Component)
LEFT JOIN AGG_K ak ON f.Report = ak.Report AND fold(f.Component) = fold(ak.Component);

SELECT * FROM OLAP_DEFICIT;
```

</details>

### 🗄 Classic Build & Network Sync

<details>
<summary>Show</summary>

SingularityClassic (SingularityClassic.html) is a version designed for older hardware and legacy browsers. It has been tested in Pale Moon, as well as in Safari on an iPad 4. It supports environments as far back as Windows 98 (running IE 6). The program is entirely offline; once opened from a host, it can continue to function for some time even without an internet connection. It utilizes both `localStorage` (for modern browsers) and `userData` (for older browsers) for data storage. Saving and loading are supported via both modern JSON-based methods and a legacy, character-by-character approach—the latter is slower, but ensures compatibility with older browsers.

The files `Singularity.html` and `server.js` provide a version that supports deployment and synchronization over a local network using Node.js. To start the server, enter `node server.js` in the Node.js console; you will then see messages indicating that the server has started. You can point the PWA—accessed from any device on the network—to the server's address to synchronize with the database. New notes created on different devices will be added during synchronization, while deleted notes are marked with a "tombstone" icon.

</details>
