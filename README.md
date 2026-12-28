# 📖 Компендиум / Compendium

<details>
<summary>Скриншоты</summary>
  
![Скриншот 1](Screenshot_2026-12-13-17-24-42-02_40deb401b9ffe8e1df2f1cc5ba480b12.jpg)

![Скриншот 2](Screenshot_2026-12-13-17-24-48-39_40deb401b9ffe8e1df2f1cc5ba480b12.jpg)

![Скриншот 3](Screenshot_2026-12-13-17-24-54-14_40deb401b9ffe8e1df2f1cc5ba480b12.jpg)

![Скриншот 4](Screenshot_2026-12-13-17-25-20-52_40deb401b9ffe8e1df2f1cc5ba480b12.jpg)
</details>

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
    - [6. Онлайн-аналитика OLAP (Куб)](#6-онлайн-аналитика-olap-куб)
  - [📅 Планировщик задач](#-планировщик-задач)
  - [🤖 AI-ассистент](#-ai-ассистент)
  - [📦 Офлайн-пакет и перенос данных](#-офлайн-пакет-и-перенос-данных)
  - [📖 Словарь терминов](#-словарь-терминов)
  - [🗄 Синхронизация по сети](#-синхронизация-по-сети)
- **[English](#english)**
  - [🌐 Concept & Accessibility](#-concept--accessibility)
  - [🛠 Key Features](#-key-features)
    - [1. Text Notes & Knowledge Base (Wiki)](#1-text-notes--knowledge-base-wiki)
    - [2. Table Notes & Lightweight Excel](#2-table-notes--lightweight-excel)
    - [3. SQL Analytics (SQLite Engine)](#3-sql-analytics-sqlite-engine)
    - [4. Projects, Logs, and TRIZ](#4-projects-logs-and-triz)
    - [5. Drawing Module (Early AutoCAD R13 Paradigm)](#5-drawing-module-early-autocad-r13-paradigm)
    - [6. OLAP - Online Analytics (Cube)](#6-olap---online-analytics-cube)
  - [📅 Task Scheduler](#-task-scheduler)
  - [🤖 AI Assistant](#-ai-assistant)
  - [📦 Offline Package & Data Transfer](#-offline-package--data-transfer)
  - [📖 Glossary of Terms](#-glossary-of-terms)
  - [🗄 Network Sync](#-network-sync)

---

## Русский

**Компендиум** — это универсальное кросс-платформенное веб-приложение по принципу «всё в одном» или «всё нужное подтрукой» с гибким доступом для работы с данными, заметками, расчетами и чертежами. Программа объединяет текстовый редактор, урезанный Excel, SQL-движок, Канбан, ТРИЗ-модуль, CAD-систему, AI-ассистент с семантическим поиском по заметкам с моделью трансформера e5-small, режимом старого доброго BM-25 (Best Match 25) или гибридный поиск для уточнения найденного простого поиска нейросетью.

### 🌐 Концепция и Доступность

<details>
<summary>Показать</summary>

* **Полная кроссплатформенность:** Работает онлайн, как веб-офлайн (PWA приложение), то есть кэшируется, после чего не требует интернета, ведь всё уже загружено, а также в виде отдельных сборок с диска устройства (APK для Android и EXE для Windows) через разные сборщики типа "html2apk" или "html2exe". Внутри APK и EXE используются свои изолированные WEB-окружения (WebViews).
* **Локальное хранение:** Все данные хранятся только на вашем устройстве — заметки, база SQL и тяжёлые данные (срезы куба, снимки, лог действий, чертежи, ТРИЗ) — в `IndexedDB` вашего браузера, а мелкие настройки интерфейса — в `localStorage`. Полная приватность — никаких внешних серверов. Имеется поддержка сервера в локальной сети (через NodeJS например).
* **Переносимость хранилища:** при обновлении с ранних версий данные из `localStorage` автоматически мигрируют в `IndexedDB` при первом запуске — вручную ничего переносить не нужно (для обновления из ссылки может требоваться несколько перещупусков, прежде чем нужный кэш подтягивается).
* **Автономность:** При первом запуске библиотека SQL кэшируется для работы офлайн. Дашборды и Лог работают офлайн «из коробки».
* **Перенос данных:** Файл базы данных легко переносится между устройствами любым удобным способом (например, через облако). Для облачного переноса есть возможность использовать Rest API с OAuth токеном для Google диска или Яндекс диска (или и туда и туда).

</details>


---

### 🛠 Основные возможности

#### 1. Текстовые заметки & База знаний (Wiki)

<details>
<summary>Показать</summary>

* **Семантические связи:** Связывайте заметки по смыслу через Wiki-ссылки: `[[ссылка на другую заметку]]`. Создавая ссылку на другую заметку, автоматически создаётся и ссылка обратно в другой заметке.
* **Блочная структура:** Текст делится на блоки (абзацы). Нажмите на 6 точек слева от блока (или зажмите пальцем на телефоне), дождитесь подсветки и перетащите блок в нужное место, на блок, на место которого должен встать переносимый. Замещаемый встанет на бывшее место переносимого блока.
* **Быстрое меню (`/` или кнопка `+`):** Нажмите `/` на ПК или кнопку `+` на телефоне в начале строки для вызова меню вставки блоков (таблицы, разделители, стили). Доступен быстрый поиск по меню.
* **Управление:** Кнопка **«+ Новая заметка»** на сайдбаре создает документ. Кнопка **«Удалить»** (с подтверждением) очищает заметки.
* **Экспорт:** Поддерживается выгрузка в форматы **Word** и **TXT**.

</details>

#### 2. Табличные заметки & Урезанный Excel

<details>
<summary>Показать</summary>

* **Управление строками и столбцами:** Копируйте/вставляйте строки кликом по номеру слева. Столбцы управляются через меню фильтров (кнопка «Стрелочка» в заголовке).
* **Перенос данных (ПК):** Сделайте ввод в ячейке неактивным, зажмите ЛКМ на пустом месте ячейки и перетащите её содержимое в другую.
* **Формулы:** Поддерживаются формулы в стиле Excel. Заголовки столбцов соответствуют буквам (A, B, C...). Формулы пишутся поячеечно (без растягивания диапазонов), что подходит для быстрых расчетов. Также в заголовках столбцов есть значки формул, по ним можно применять формулы целиком к столбцам.
* **Импорт/Экспорт Excel:** Поддерживается загрузка файлов `.xlsx` (первая строка обязательно должна быть заголовками) с сохранением и переносом формул. Также добавлен и импорт `.CSV` файлов (меню по кнопке импорта Excel).

</details>

#### 3. SQL-аналитика (SQLite движок)

<details>
<summary>Показать</summary>

* **Полноценный SQL:** К табличным заметкам можно применять SQL и сложные CTE-запросы, цепочки запросов с CREATE TEMP TABLE... .
* **Регистронезависимость для кириллицы:** Реализована кастомная функция `fold()` для обхода ограничений SQLite.
  * *Пример запроса:*
    ```sql
    SELECT s.Имя, s.Фамилия, w.Стаж 
    FROM Сотрудники s 
    LEFT JOIN "Опыт работы" w ON fold(s.Имя) = fold(w.Имя);
    ```
    *(Внимание: из-за внешнего обработчика функция fold() снижает скорость выполнения). Однако можно обойти ограничение, например сначала, в CTE-запросе, применив функцию fold() к нужным столбцам и последующим использованием уже нормализованных столбцов*
* **Сохранение:** Запросы сохраняются вместе с базой данных. Результат можно экспортировать в новую табличную заметку или встроить таблицей в текстовую заметку. Также сохраняются индексы AI-модели, срезы OLAP-куба, шаблоны.
* **OLAP-аналитика:** Кнопка **«Куб»** на сайдбаре открывает меню для построения OLAP-матриц на основе выбранных таблиц. Есть топографическая подстветка значений, заполняющиеся бары в ячейках, возможность добавить фильтр или новую формулу к имеющимся мерам.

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

#### 6. Онлайн-аналитика OLAP (Куб)

<details>
<summary>Показать описание и возможности</summary>

**Что это такое.** OLAP (Online Analytical Processing — «аналитическая обработка данных в реальном времени») — классическая технология многомерного анализа: вместо листания тысяч строк вы собираете из них компактную матрицу. Строки и колонки матрицы — это **измерения** (например, категория, месяц, исполнитель), а внутри ячеек считаются **меры** (суммы, средние, количества). Проще всего представить куб как «сводную таблицу» из Excel, но встроенную прямо в заметку: все вычисления выполняются браузером на движке SQLite, без сервера и интернета.

Возможности куба:

* **Источник:** любая табличная заметка базы. Перед построением данные можно подготовить SQL-запросом (раздел 3) — результат запроса тоже годится в источник.
* **Измерения (строки и колонки):** порядок измерений задаёт иерархию — чем левее (или выше), тем крупнее группировка. Поддерживаются «хлебные крошки»: уровень можно свернуть и развернуть обратно (сверление, drill-down).
* **Вычисляемые измерения:** при добавлении измерения доступна трансформация: Год, Месяц (ГГГГ-ММ), Квартал, День, День недели, Целая часть, Корзина ×10, Корзина ×100, ЗАГЛАВНЫЕ. Столбец дат группируется по месяцам, числовой столбец — по десяткам и сотням. В шапке и «крошках» имя выглядит понятно, например «Месяц(Дедлайн)», а сверление и срезы учитывают трансформацию автоматически.
* **Меры (агрегации):**
  * числовые — СУММА, СРЕДНЕЕ, МИНИМУМ, МАКСИМУМ, КОЛИЧЕСТВО, РАЗНЫХ (количество уникальных значений);
  * текстовые — СПИСОК (все значения ячейки через запятую), СПИСОК ПОСТРОЧНО (каждое значение с новой строки), ПЕРВОЕ и ПОСЛЕДНЕЕ (первое/последнее значение группы в порядке строк таблицы). Текстовые меры показывают в ячейках перечни, имена и комментарии — отчёт отвечает не только «сколько», но и «из чего состоит» (свёртка значений аггрегатной функцией с группировкой и тут же её развёртка для понимания из чего состоит конечное значение).
* **Срезы (фильтры):** ограничение данных по значениям столбцов. Конфигурация куба (измерения, меры, срезы, представления) сохраняется кнопкой 💾 и восстанавливается через 📂 — любимые срезы переключаются в один тап.
* **Представления:** само значение, % от итога, % по строкам, % по колонкам, ранг, нарастающий итог. Для текстовых мер представления не применяются — ячейка показывает само значение.
* **Тепловая карта:** числовые ячейки подкрашиваются по величине — пики и провалы видны без чтения цифр (на текст она не влияет).
* **Топ-N и сортировка:** показываются только крупнейшие значения, остальное сворачивается в строку «Прочие»; сортировка по имени или по величине (текстовые меры сортируются по алфавиту, детерминированно).
* **Подсказки:** длинные текстовые значения в ячейках (например, большие списки) обрезаются с многоточием; полный текст показывается по наведению курсора или доинному тапу на телефоне — таблица не растягивается, внутрь модального списка можно "заскочить" и листать его.
* **Снимки (📸):** фиксируют результат построения куба на текущий момент — строки и значения всех числовых мер. Хранится до 20 снимков. Два снимка можно сравнить (⚖️): таблица «A / B / Δ / Δ %» по каждой мере с подсветкой расхождений зелёным/красным. Это основа what-if анализа: снимок рабочей таблицы = «как есть», снимок копии с изменёнными параметрами = «что если» — разница видна сразу.
* **График (📈):** построение диаграмм прямо из куба — столбцы или линии по строкам либо по колонкам, выбор любой числовой меры. Отрицательные значения рисуются ниже нулевой линии красным, значения подписываются прямо на диаграмме; рендер на чистом SVG без библиотек.
* **Бары (📊):** в каждой числовой ячейке рисуется полоска, пропорциональная значению от максимума колонки. С честной нулевой линией: положительные — зелёные вправо от нуля, отрицательные — красные влево, так что знаки различимы с первого взгляда. Работает поверх тепловой карты и во всех итогах.
* **Дополнительно:** транспонирование (строки ↔ колонки), формулы поверх мер, закрепление шапки и столбца, просмотр сгенерированного SQL-запроса.
* **Экспорт:** результат сохраняется в табличную заметку и в Excel (с сохранением структуры и итогов) — готовый отчёт в пару тапов. Для списков построчно, полученных GROUP_CONCAT в заголовках табличных заметок есть чекбокс "Переносить текст" (это же надо использовать и в Excel).

</details>


### 📅 Планировщик задач

<details>
<summary>Показать</summary>

**Планировщик** — календарь для задач из канбана: каждая задача со сроком попадает на конкретный день, и рабочий день виден целиком — что запланировано, что выполнено, что просрочено, попытка воссоздать ту самую агенду из Emacs.

* **Виды:** день, неделя, месяц. В видах недели и месяца задачи перетаскиваются между днями (drag & drop) — перенести «на завтра» или «на следующую неделю» можно одним движением.
* **Повторения:** задачи с повторением (каждый день, будни Пн–Пт, каждую неделю, месяц, год) при выполнении автоматически переносятся на следующую дату по правилу повторения. Пример: «Оплатить счёт» каждый месяц — сделали в феврале, появилась запись на март.
* **Просроченные:** задачи с датой в прошлом и незакрытым статусом подсвечиваются в отдельном списке — ничего не теряется.
* **Диапазоны:** задача может занимать период (дата начала — дата окончания), например командировка или этап проекта; она отображается на каждом дне диапазона.
* **Связь с канбаном:** отметка «✅ Готово» в Планировщике меняет статус задачи в канбане и наоборот — статус всегда один и тот же в обоих видах.
* **Быстрые действия:** перенос несделанных задач на завтра одним тапом; задача без срока не попадает в календарь, но остаётся в канбане.
Также отдельно есть добавление напоминаний, как с указанием связанной заметки, чтобы сразу в неё перейти, так и без неё.

</details>

### 🤖 AI-ассистент

<details>
<summary>Показать</summary>

**AI-ассистент** — встроенный чат, который отвечает на вопросы по содержимому ваших заметок. Главный принцип — локальность: индексирование и поиск работают прямо в браузере, данные не покидают устройство, офлайн-режим полностью самодостаточен.

Как это устроено:

* **Индексирование:** заметки разбиваются на фрагменты, каждый фрагмент превращается в **эмбеддинг** — вектор, отражающий смысл текста. Индекс хранится в `IndexedDB` вместе с базой и переносится вместе с ней (экспорт/импорт базы, синхронизация с сервером).
* **Семантический поиск:** вопрос пользователя тоже превращается в вектор, и по **косинусной близости** отбираются самые близкие по смыслу заметки, 20 заметок. Если смвсл несёт только первая или первые три к примеру, остальные - просто до заполнение по близкому контексту. Поиск работает по смыслу, а не по совпадению слов: запрос «дефицит упаковки» найдёт заметку про «нехватку тары», даже если общих слов в них нет.
* **Ответ:** найденные фрагменты и заметки возвращаются как результат — карточки со ссылками на источник. Генерация текста не выполняется: ответ — это найденные материалы, а не пересказ модели. Так работает retrieval-часть RAG-подхода (см. словарь) — формирование ответа из заметок целиком локально, уже без языковой модели. Также добавлены контекстные временные метки, поэтому модель может понять "сегодня", "завтра", "на прошлой/этой/следующей неделе", и так далее до года.
* **Приватность:** заметки и вопросы обрабатываются только на вашем устройстве — индексирование, поиск и формирование ответа полностью локальны, внешние сервисы не задействуются.

#### О модели multilingual-e5-small

Поиск по смыслу выполняет модель **multilingual-e5-small** — компактная модель текстовых эмбеддингов от Microsoft Research (репозиторий `intfloat/multilingual-e5-small`, лицензия MIT).

* **Архитектура:** энкодер на основе **XLM-RoBERTa** — мультиязычной версии RoBERTa, обученной на корпусе CC-100 (около 2,5 ТБ текста) на 100 языках. У multilingual-e5-small — 12 трансформерных слоёв, скрытая размерность 384 (итоговый вектор — тоже 384-мерный), 12 голов внимания, словарь ~250 тыс. токенов, контекст до 512 токенов, около 118 млн параметров (~224 МБ весов).
* **Обучение (два этапа):**
  1. *Контрастное предобучение с «слабой разметкой»* — на ~5 млрд автоматически собранных текстовых пар (mC4, CC News, переводные пары NLLB, Wikipedia, Reddit, S2ORC, StackExchange и др.). Задача — сблизить векторы близких по смыслу текстов и отодвинуть далёкие (контрастная функция потерь InfoNCE).
  2. *Дообучение на размеченных данных* — поисковые наборы (MS MARCO), NLI и другие задачи.
* **Языки:** около 100, включая русский и английский; редкие языки могут работать хуже (модель делится ресурсами между языками).
* **Нюансы применения:** входной текст размечается префиксом — `query: ` для запроса, `passage: ` для документов; итоговые векторы нормализуются, а сравнение выполняется по косинусной близости. Из-за низкой температуры при обучении значения сходства обычно лежат в диапазоне 0,7–1,0 — важен порядок результатов, а не абсолютные значения.
* **В Компендиуме:** модель запускается прямо в браузере в формате ONNX (через ONNX Runtime Web), поэтому эмбеддинги считаются офлайн, без внешних сервисов и без установки Python.

</details>

### 📦 Офлайн-пакет и перенос данных

<details>
<summary>Показать</summary>

**Экспорт базы данных** (кнопка **«Экспорт»** на сайдбаре) создаёт файл `zettelkasten-ГГГГ-ММ-ДД.json` со всем содержимым приложения:

* **Заметки** — все текстовые и табличные: вместе с данными SQL-базы, формулами и заголовками колонок;
* **SQL-запросы** — сохранённые запросы и последний введённый текст запроса;
* **Дашборды и куб** — шаблоны дашбордов, сценарии OLAP, снимки куба и результаты сравнения снимков;
* **Чертёж** — текущее состояние CAD-модуля;
* **Напоминания и шаблоны заметок**;
* **Индекс эмбеддингов AI-ассистента** (`aiCache`) — если индекс уже построен, он едет внутри файла базы: на новом устройстве семантический поиск заработает сразу, без переиндексации заметок.

Кнопка **«Импорт»** восстанавливает из файла базы заметки и всё перечисленное, включая кеш эмбеддингов. Файл переносится на флешке или через облако — после импорта приложение работает с полными данными офлайн. Обратите внимание: раздел ТРИЗ при экспорте базы не сохраняется — выгружайте его отдельно в Word/TXT/Excel.

**Отдельный перенос индекса поиска** — в шапке AI-ассистента есть кнопки ⬇ и ⬆: кеш эмбеддингов сохраняется в файл `compendium-ai-cache.json` и импортируется обратно (например, чтобы перенести или обновить индекс на другом устройстве без полного экспорта базы). Кнопка ⇅ синхронизирует кеш с сервером локальной сети.

**Офлайн-пакет (кнопка 📦)** — один файл `compendium-offline-ГГГГ-ММ-ДД.pkg` со всеми офлайн-кешами приложения:

* **Библиотеки** — SQL.js (SQL-движок), xlsx (импорт/экспорт Excel), transformers.js (модуль эмбеддингов);
* **ONNX Runtime** — браузерный движок исполнения нейросети (файлы `.mjs` и `.wasm`);
* **Файлы модели multilingual-e5-small** — чтобы эмбеддинги считались прямо на устройстве.

Как это работает: на устройстве с интернетом нажмите **«Докачать всё (нужна сеть)»** — в кеш попадут свежие копии библиотек и модели, затем **«Экспортировать пакет»**. Пакет и `Compendium.html` кладутся на флешку; на новом устройстве открывается `Compendium.html`, пакет импортируется кнопкой ⬆ — и приложение полностью работает без интернета: заметки, SQL, куб, чертежи и семантический поиск по заметкам.

Важно: пакет содержит только библиотеки и модель — заметки переносятся отдельно (Экспорт/Импорт базы, см. выше). При импорте пакета ассистент оживает без перезагрузки страницы. Окно пакета показывает диагностику — чего не хватает для полного офлайна (файлы модели, движок ONNX) — и умеет убирать файлы старой модели (если вдруг хочется поэкспериментировать с тяжёлыми моделями на мощной машине).

</details>

### 📖 Словарь терминов

<details>
<summary>Показать</summary>

* **SQL** (Structured Query Language — «язык структурированных запросов») — стандартный язык общения с базами данных: выборка, фильтрация, группировка, объединение таблиц. Пример: `SELECT Имя FROM Сотрудники WHERE Стаж > 5`.
* **SQLite** — компактная встраиваемая база данных: целая СУБД в одном файле, без отдельного сервера. В Сингулярности она работает прямо в браузере (через библиотеку SQL.js), поэтому запросы выполняются офлайн.
* **CTE** (Common Table Expression) — «временная таблица» внутри запроса (`WITH x AS (...)`): позволяет разбить сложный запрос на читаемые шаги. В примерах ниже используется целая цепочка таких шагов (`CREATE TEMP TABLE`).
* **JOIN** — соединение двух таблиц по общему столбцу. LEFT JOIN берёт все строки левой таблицы, даже если пары в правой не нашлось (пропуски заполняются пустыми значениями).
* **fold()** — собственная функция Сингулярности для сравнения текста без учёта регистра, включая кириллицу (в SQLite для этого нет стандартного аналога).
* **OLAP** (Online Analytical Processing) — многомерный анализ данных: свёртка строк в матрицу по измерениям и мерам. В повседневной практике — «сводная таблица» (pivot table).
* **Измерение** — столбец, по которому группируются данные (кто, где, когда). **Мера** — то, что считается внутри каждой ячейки (число или список). **Агрегация** — способ свёртки (сумма, среднее, количество и т.д.).
* **Сверление (drill-down)** — переход от общей группировки к детальной: из «итого за год» — к месяцам, из месяцев — к конкретным строкам.
* **Срез** — фильтр, ограничивающий данные (например, только статус «Готово» и только 2026 год).
* **Снимок куба** — зафиксированный результат построения куба (строки и значения мер) на момент снятия. Снимки сравниваются между собой и показывают, как изменились данные.
* **What-if анализ** — анализ «что если»: данные копируются, в копии меняются параметры, и разница в результатах сравнивается с базовым вариантом (например, через снимки куба).
* **Канбан** — доска задач с колонками-статусами («Сделать», «В процессе», «Готово»); метод визуального управления работой.
* **ТРИЗ** — Теория Решения Изобретательских Задач (Г. С. Альтшуллер); **АРИЗ** — Алгоритм Решения Изобретательских Задач, её пошаговая методика.
* **CAD** (Computer-Aided Design) — системы автоматизированного черчения (AutoCAD и аналоги). **DXF** — обменный формат чертежей; **SVG** — векторная графика (чертёж не теряет чёткости при любом увеличении); **PNG** — растровое изображение.
* **AutoLISP** — язык сценариев AutoCAD; в Сингулярности чертежи можно описывать похожим лисп-подобным кодом.
* **PWA** (Progressive Web App) — веб-приложение, которое устанавливается на устройство как обычное приложение и умеет работать офлайн.
* **WebView** — «встроенный браузер» внутри мобильного или настольного приложения: в нём исполняются APK/EXE-сборки.
* **localStorage** — встроенное хранилище браузера: данные лежат на вашем устройстве, а не на сервере.
* **Node.js** — среда запуска JavaScript вне браузера; файл `server.js` поднимает локальный сервер синхронизации.
* **Диаграмма Ганта** — горизонтальные полосы на оси времени, показывающие длительность и последовательность этапов.
* **JSON** — универсальный текстовый формат обмена данными, одинаково читаемый человеком и программой.
* **Эмбеддинг (вектор)** — числовое представление смысла текста: фрагмент превращается в вектор (например, длиной 384 числа), и близкие по смыслу тексты получают близкие векторы.
* **Косинусная близость** — мера сходства векторов: угол между ними (1 — одинаковый смысл, 0 — unrelated). На ней построен семантический поиск AI-ассистента.
* **Семантический поиск** — поиск по смыслу через эмбеддинги, в отличие от классического поиска по ключевым словам: совпадения слов не обязательны.
* **multilingual-e5-small** — модель эмбеддингов от Microsoft Research (MIT): 118 млн параметров, 384-мерные векторы, ~100 языков, включая русский; см. раздел «AI-ассистент».
* **XLM-RoBERTa** — мультиязычная версия модели RoBERTa (обучена на корпусе CC-100 на 100 языках); основа архитектуры multilingual-e5-small.
* **Префиксы query/passage** — служебные метки, которые модель E5 требует перед текстом: `query: ` для запроса, `passage: ` для документа.
* **ONNX / ONNX Runtime Web** — формат и среда исполнения нейросетевых моделей в браузере; благодаря им модель работает офлайн прямо на устройстве.
* **RAG** (Retrieval-Augmented Generation) — схема «поиск + формирование ответа»: система находит релевантные фрагменты заметок и собирает из них ответ. В Компендиуме это работает целиком на устройстве, без языковой модели.
* **LLM** (Large Language Model) — большая языковая модель: генеративная нейросеть, формирующая связный текст. Для работы Компендиума не требуется — ответ ассистента собирается из найденных фрагментов локально.

</details>

### 🗄 Синхронизация по сети

Файлы Compendium.html (или index.html, как удобно, оба имени перечислены в сервере) и server.js представляют собой версию с развертыванием и синхронизацией в локальной сети например через NodeJS. Для запуска сервера, в консоли NodeJS нужно ввести > node server.js, появятся сообщения о запуске сервера. Можно указать адрес сервера в PWA с любого устройства в той же сети и синхронизироваться с базой, новые заметки с разных устройств будут добавляться при синхронизации, есть защита от дубликатов, к ним добавляется индекс. Синхронизация всегда "дельта", заметка добавлена - она переносится, заметка удалена - удаляется, а не вся база каждый раз 

</details>

---
---

## English

**Compendium** is a universal cross-platform web application built on the "all-in-one" or "everything you need at hand" principle, offering flexible access for working with data, notes, calculations and drawings. The program combines a text editor, a slimmed-down Excel, an SQL engine, Kanban, a TRIZ module, a CAD system, and an AI assistant with semantic search over notes powered by the e5-small transformer model, the good old BM-25 (Best Match 25) mode, or hybrid search for refining the neural network's simple-search results.

### 🌐 Concept and Availability

<details>
<summary>Show</summary>

* **Full cross-platform capability:** Works online, as a web-offline (PWA) app — that is, it gets cached and afterwards requires no internet, since everything is already downloaded — and also as standalone builds from the device's disk (APK for Android and EXE for Windows) via various packagers such as "html2apk" or "html2exe". Inside the APK and EXE, their own isolated web environments (WebViews) are used.
* **Local storage:** All data is stored only on your device — notes, the SQL database and heavy data (cube slices, snapshots, action log, drawings, TRIZ) — in your browser's `IndexedDB`, while minor interface settings go to `localStorage`. Complete privacy — no external servers. A LAN server is also supported (via Node.js, for example).
* **Storage portability:** when upgrading from earlier versions, data from `localStorage` is automatically migrated to `IndexedDB` on the first launch — nothing needs to be moved by hand (updating from a link may require several restarts before the needed cache is picked up).
* **Offline capability:** On the first launch, the SQL library is cached for offline work. Dashboards and the Log work offline "out of the box".
* **Data portability:** The database file can easily be moved between devices in any convenient way (e.g., via the cloud). For cloud transfer, there is the option of using a REST API with an OAuth token for Google Drive or Yandex Disk (or both).

</details>


---

### 🛠 Main Features

#### 1. Text Notes & Knowledge Base (Wiki)

<details>
<summary>Show</summary>

* **Semantic links:** Link notes by meaning through Wiki-links: `[[link to another note]]`. When you create a link to another note, a backlink is automatically created in the other note.
* **Block structure:** Text is divided into blocks (paragraphs). Click the 6 dots to the left of a block (or press and hold on a phone), wait for the highlight and drag the block to where you need it — onto a block whose place the moved block should take. The displaced block will take the former place of the moved one.
* **Quick menu (`/` or the `+` button):** Press `/` on a PC or the `+` button on a phone at the start of a line to open the block insertion menu (tables, dividers, styles). Quick search within the menu is available.
* **Management:** The **"+ New Note"** button on the sidebar creates a document. The **"Delete"** button (with confirmation) clears notes.
* **Export:** Export to **Word** and **TXT** formats is supported.

</details>

#### 2. Table Notes & Slimmed-Down Excel

<details>
<summary>Show</summary>

* **Row and column management:** Copy/paste rows by clicking the number on the left. Columns are managed through the filter menu (the "Arrow" button in the header).
* **Data transfer (PC):** Deactivate cell input, press and hold the left mouse button on an empty area of a cell and drag its content into another one.
* **Formulas:** Excel-style formulas are supported. Column headers correspond to letters (A, B, C...). Formulas are written cell by cell (no range dragging), which suits quick calculations. There are also formula icons in the column headers, and they can be used to apply formulas to entire columns.
* **Excel Import/Export:** Uploading `.xlsx` files is supported (the first row must necessarily be headers) with formulas preserved and carried over. Import of `.CSV` files has also been added (menu behind the Excel import button).

</details>

#### 3. SQL Analytics (SQLite engine)

<details>
<summary>Show</summary>

* **Full-fledged SQL:** SQL and complex CTE queries, chains of queries with CREATE TEMP TABLE... can be applied to table notes.
* **Case-insensitivity for Cyrillic:** A custom `fold()` function has been implemented to work around SQLite's limitations.
  * *Sample query:*
    ```sql
    SELECT s.FirstName, s.LastName, w.Experience 
    FROM Employees s 
    LEFT JOIN "Work Experience" w ON fold(s.FirstName) = fold(w.FirstName);
    ```
    *(Note: because of the external handler, the fold() function slows down query execution. However, the limitation can be worked around — for example, by first applying the fold() function to the needed columns in a CTE query and then using the already normalized columns.)*
* **Persistence:** Queries are saved together with the database. The result can be exported to a new table note or embedded as a table into a text note. AI-model indexes, OLAP-cube slices and templates are also saved.
* **OLAP analytics:** The **"Cube"** button on the sidebar opens a menu for building OLAP matrices based on the selected tables. There is a topographic highlight of values, bars filling up in cells, and the ability to add a filter or a new formula to the existing measures.

</details>

#### 4. Projects, Logs and TRIZ

<details>
<summary>Show</summary>

* **Kanban board:** A simple board for tracking processes and tasks and recording important information.
* **Log (Action journal):** Records all actions with timestamps (imports included). A **Gantt chart** is plotted on the timeline from the previous event up to the current time (a red line). The log can be exported.
* **TRIZ module:** A tool for recording the thought process according to ARIZ and saving inventive ideas. Requires an understanding of the TRIZ methodology. Data is exported to Word, TXT or Excel (this section is not saved in the shared database file on export).

</details>

#### 5. Drawing Module (Analog of AutoCAD R13)

<details>
<summary>Show</summary>

* **Formats:** Drawings are saved/loaded as object coordinates in **JSON** or **DXF**. Export to **SVG** and **PNG** is available (with a 2-unit margin from the frame or the outermost elements).
* **PC controls:** Right mouse button — panning the canvas, left mouse button — selecting objects.
* **Smartphone controls:** The **"FRAME"** tool switches between selection mode and finger panning (finger tolerance 2.5 points).
* **AutoLISP interpreter:** Lets you describe a drawing with code (a LISP program). A sample is available via the "Example" button in the interpreter. If you replace commands (for example, `PLINE` with `LINE`), the resulting drawing changes.
* **Properties and Styles:** The **PROPERTIES** function changes the properties of a selected group of objects. The **STYLE** function sets the line style (for new lines or for the selected one).

</details>

#### 6. Online OLAP Analytics (Cube)

<details>
<summary>Show description and capabilities</summary>

**What it is.** OLAP (Online Analytical Processing) is a classic multidimensional analysis technique: instead of scrolling through thousands of rows, you fold them into a compact matrix. The rows and columns of the matrix are **dimensions** (e.g., category, month, performer), while inside the cells **measures** are computed (sums, averages, counts). The easiest way to picture the cube is as Excel's "pivot table" built right into a note: all calculations run in the browser on the SQLite engine, with no server and no internet.

Cube capabilities:

* **Source:** any table note in the database. Before building, the data can be prepared with an SQL query (section 3) — the query result also works as a source.
* **Dimensions (rows and columns):** the order of dimensions sets the hierarchy — the further left (or higher), the coarser the grouping. "Breadcrumbs" are supported: a level can be collapsed and expanded back (drill-down).
* **Calculated dimensions:** when adding a dimension, a transformation is available: Year, Month (YYYY-MM), Quarter, Day, Day of week, Integer part, Bin ×10, Bin ×100, UPPERCASE. A date column is grouped by months, a numeric column — by tens and hundreds. In the header and in the breadcrumbs the name reads clearly, e.g. "Month(Deadline)", and drill-down and slicing take the transformation into account automatically.
* **Measures (aggregations):**
  * numeric — SUM, AVERAGE, MINIMUM, MAXIMUM, COUNT, DISTINCT (count of unique values);
  * text — LIST (all values of the cell, comma-separated), LIST LINE BY LINE (each value on a new line), FIRST and LAST (first/last value of the group in the table's row order). Text measures show lists, names and comments in cells — the report answers not only "how much" but also "what it consists of" (a fold of values with an aggregate function and grouping, with an immediate unfolding of that same fold so you can see what the final value is made of).
* **Slicers (filters):** restricting the data by column values. The cube configuration (dimensions, measures, slicers, views) is saved with the 💾 button and restored via 📂 — favorite slices switch in a single tap.
* **Views:** the value itself, % of total, % of row, % of column, rank, running total. Views do not apply to text measures — the cell shows the value itself.
* **Heat map:** numeric cells are tinted by magnitude — peaks and dips are visible without reading the numbers (text is not affected).
* **Top-N and sorting:** only the largest values are shown, the rest collapses into an "Others" row; sorting by name or by magnitude (text measures are sorted alphabetically, deterministically).
* **Tooltips:** long text values in cells (e.g., large lists) are truncated with an ellipsis; the full text is shown on hover or with a long tap on a phone — the table does not stretch, and you can "dive into" the modal list and scroll through it.
* **Snapshots (📸):** they fix the cube's result at the current moment — the rows and values of all numeric measures. Up to 20 snapshots are stored. Two snapshots can be compared (⚖️): an "A / B / Δ / Δ %" table for each measure, with discrepancies highlighted green/red. This is the basis of what-if analysis: a snapshot of the working table = "as is", a snapshot of a copy with changed parameters = "what if" — the difference is visible right away.
* **Chart (📈):** build diagrams straight from the cube — columns or lines by rows or by columns, with any numeric measure selectable. Negative values are drawn below the zero line in red, values are labeled right on the diagram; rendering is done in pure SVG with no libraries.
* **Bars (📊):** each numeric cell gets a bar proportional to its share of the column's maximum. With an honest zero line: positives are green to the right of zero, negatives are red to the left, so signs are distinguishable at a glance. Works on top of the heat map and in all totals.
* **Extras:** transposition (rows ↔ columns), formulas over measures, pinned header and column, viewing the generated SQL query.
* **Export:** the result is saved into a table note and into Excel (with structure and totals preserved) — a ready report in a couple of taps. For line-by-line lists obtained via GROUP_CONCAT in table-note headers, there is a "Wrap text" checkbox (use the same option in Excel as well).

</details>


### 📅 Task Planner

<details>
<summary>Show</summary>

The **Planner** is a calendar for tasks from the Kanban board: every task with a due date lands on a specific day, and the whole workday is visible — what is scheduled, what is done, what is overdue; an attempt to recreate that same agenda from Emacs.

* **Views:** day, week, month. In the week and month views, tasks are dragged between days (drag & drop) — moving one "to tomorrow" or "to next week" takes a single gesture.
* **Recurrence:** tasks with a repeat rule (daily, weekdays Mon–Fri, weekly, monthly, yearly) automatically move to the next date according to the rule when completed. Example: "Pay the bill" every month — done in February, an entry appears for March.
* **Overdue:** tasks with a past date and an open status are highlighted in a separate list — nothing gets lost.
* **Ranges:** a task can span a period (start date — end date), e.g., a business trip or a project phase; it is displayed on every day of the range.
* **Kanban link:** the "✅ Done" mark in the Planner changes the task status on the board and vice versa — the status is always the same in both views.
* **Quick actions:** move unfinished tasks to tomorrow with one tap; a task without a due date does not enter the calendar but stays on the board.
Separately, you can also add reminders, both with a linked note (to jump straight to it) and without one.

</details>

### 🤖 AI Assistant

<details>
<summary>Show</summary>

The **AI Assistant** is a built-in chat that answers questions about the contents of your notes. The core principle is locality: indexing and search run right in the browser, the data never leaves the device, and offline mode is fully self-sufficient.

How it works:

* **Indexing:** notes are split into fragments, and each fragment is turned into an **embedding** — a vector reflecting the meaning of the text. The index is stored in `IndexedDB` together with the database and travels with it (database export/import, server synchronization).
* **Semantic search:** the user's question is also turned into a vector, and by **cosine similarity** the notes closest in meaning are selected — 20 notes. If the meaning is carried by only the first one or the first three, say, the rest is simply padding filled in by close context. The search works by meaning, not by word match: the query "packaging shortage" will find a note about "container shortfall" even if the two share no common words.
* **Answer:** the found fragments and notes are returned as the result — cards with links to the source. No text generation is performed: the answer is the retrieved material, not a model's retelling. This is the retrieval part of the RAG approach (see the glossary) — composing the answer from notes happens entirely locally, already without a language model. Contextual timestamps have also been added, so the model can understand "today", "tomorrow", "last/this/next week", and so on up to a year.
* **Privacy:** notes and questions are processed only on your device — indexing, search and answer composition are fully local, no external services are involved.

#### About the multilingual-e5-small model

The meaning-based search is powered by **multilingual-e5-small** — a compact text-embedding model from Microsoft Research (repository `intfloat/multilingual-e5-small`, MIT license).

* **Architecture:** an encoder based on **XLM-RoBERTa** — the multilingual version of RoBERTa, trained on the CC-100 corpus (about 2.5 TB of text) covering 100 languages. Multilingual-e5-small has 12 transformer layers, a hidden size of 384 (the final vector is 384-dimensional as well), 12 attention heads, a vocabulary of ~250 thousand tokens, a context of up to 512 tokens, and about 118 million parameters (~224 MB of weights).
* **Training (two stages):**
  1. *Contrastive pre-training with "weak supervision"* — on about 5 billion automatically collected text pairs (mC4, CC News, translated NLLB pairs, Wikipedia, Reddit, S2ORC, StackExchange, etc.). The goal is to bring vectors of texts with similar meanings closer together and push distant ones apart (the InfoNCE contrastive loss function).
  2. *Fine-tuning on labeled data* — retrieval datasets (MS MARCO), NLI and other tasks.
* **Languages:** about 100, including Russian and English; rarer languages may perform worse (the model splits its capacity between languages).
* **Usage nuances:** the input text is marked with a prefix — `query: ` for the question, `passage: ` for documents; the resulting vectors are normalized, and comparison is done by cosine similarity. Because of the low temperature during training, similarity values usually fall in the 0.7–1.0 range — the ranking order of results matters, not the absolute values.
* **In Compendium:** the model runs right in the browser in ONNX format (via ONNX Runtime Web), so embeddings are computed offline, with no external services and no Python installation.

</details>

### 📦 Offline Package and Data Transfer

<details>
<summary>Show</summary>

**Database export** (the **"Export"** button on the sidebar) creates a `zettelkasten-YYYY-MM-DD.json` file with the entire contents of the application:

* **Notes** — all text and table notes: together with SQL-database data, formulas and column headers;
* **SQL queries** — saved queries and the last entered query text;
* **Dashboards and cube** — dashboard templates, OLAP scenarios, cube snapshots and snapshot-comparison results;
* **Drawing** — the current state of the CAD module;
* **Reminders and note templates**;
* **The AI assistant's embedding index** (`aiCache`) — if the index has already been built, it rides inside the database file: on a new device, semantic search will work right away, with no re-indexing of notes.

The **"Import"** button restores from the file the notes and everything listed above, including the embedding cache. The file is carried on a flash drive or through the cloud — after import, the application works with the full data offline. Note: the TRIZ section is not saved in the database export — export it separately to Word/TXT/Excel.

**Transferring the search index separately** — in the AI assistant's header there are ⬇ and ⬆ buttons: the embedding cache is saved to a `compendium-ai-cache.json` file and imported back (e.g., to move or refresh the index on another device without a full database export). The ⇅ button syncs the cache with a LAN server.

**Offline package (the 📦 button)** — a single `compendium-offline-YYYY-MM-DD.pkg` file with all the application's offline caches:

* **Libraries** — SQL.js (SQL engine), xlsx (Excel import/export), transformers.js (the embeddings module);
* **ONNX Runtime** — the browser-side neural network execution engine (`.mjs` and `.wasm` files);
* **The multilingual-e5-small model files** — so that embeddings are computed right on the device.

How it works: on a device with internet, press **"Download everything (network required)"** — fresh copies of the libraries and the model land in the cache, then press **"Export package"**. The package and `Compendium.html` go onto a flash drive; on the new device, open `Compendium.html`, import the package with the ⬆ button — and the application works fully without internet: notes, SQL, cube, drawings and semantic search over notes.

Important: the package contains only the libraries and the model — notes are transferred separately (database Export/Import, see above). When the package is imported, the assistant comes alive without a page reload. The package window shows diagnostics — what is still missing for full offline operation (model files, the ONNX engine) — and can remove files of an old model (in case you want to experiment with heavier models on a powerful machine).

</details>

### 📖 Glossary

<details>
<summary>Show</summary>

* **SQL** (Structured Query Language) — the standard language for talking to databases: selection, filtering, grouping, joining tables. Example: `SELECT Name FROM Employees WHERE Experience > 5`.
* **SQLite** — a compact embedded database: a whole DBMS in a single file, with no separate server. In Singularity it runs right in the browser (via the SQL.js library), so queries execute offline.
* **CTE** (Common Table Expression) — a "temporary table" inside a query (`WITH x AS (...)`): it lets you break a complex query into readable steps. The examples below use a whole chain of such steps (`CREATE TEMP TABLE`).
* **JOIN** — joining two tables by a shared column. LEFT JOIN takes all rows of the left table even if no match is found in the right one (gaps are filled with empty values).
* **fold()** — Singularity's own function for case-insensitive text comparison, including Cyrillic (SQLite has no built-in equivalent for that).
* **OLAP** (Online Analytical Processing) — multidimensional data analysis: folding rows into a matrix by dimensions and measures. In everyday practice — a "pivot table".
* **Dimension** — the column the data is grouped by (who, where, when). **Measure** — what is computed inside each cell (a number or a list). **Aggregation** — the way of folding (sum, average, count, etc.).
* **Drill-down** — moving from coarse grouping to detail: from "total for the year" to months, from months to specific rows.
* **Slicer** — a filter restricting the data (e.g., only the "Done" status and only 2026).
* **Cube snapshot** — the cube-building result (rows and measure values) fixed at the moment of capture. Snapshots are compared with each other and show how the data has changed.
* **What-if analysis** — the "what if" analysis: the data is copied, parameters are changed in the copy, and the difference in results is compared with the baseline variant (e.g., via cube snapshots).
* **Kanban** — a task board with status columns ("To do", "In progress", "Done"); a method of visual work management.
* **TRIZ** — Theory of Inventive Problem Solving (G. S. Altshuller); **ARIZ** — Algorithm of Inventive Problem Solving, its step-by-step methodology.
* **CAD** (Computer-Aided Design) — automated drafting systems (AutoCAD and the like). **DXF** — the exchange format for drawings; **SVG** — vector graphics (a drawing keeps its sharpness at any zoom); **PNG** — a raster image.
* **AutoLISP** — the AutoCAD scripting language; in Singularity, drawings can be described with similar LISP-like code.
* **PWA** (Progressive Web App) — a web application that installs on the device like a regular app and can work offline.
* **WebView** — an "embedded browser" inside a mobile or desktop application: APK/EXE builds run in it.
* **localStorage** — the browser's built-in storage: the data sits on your device, not on a server.
* **Node.js** — an environment for running JavaScript outside the browser; the `server.js` file brings up a local sync server.
* **Gantt chart** — horizontal bars on a time axis showing the duration and sequence of stages.
* **JSON** — a universal text format for exchanging data, equally readable by humans and programs.
* **Embedding (vector)** — a numeric representation of a text's meaning: a fragment is turned into a vector (e.g., 384 numbers long), and texts close in meaning get close vectors.
* **Cosine similarity** — a measure of vector closeness: the angle between them (1 — same meaning, 0 — unrelated). Semantic search in the AI assistant is built on it.
* **Semantic search** — meaning-based search via embeddings, as opposed to classic keyword search: word matches are not required.
* **multilingual-e5-small** — an embedding model from Microsoft Research (MIT): 118 million parameters, 384-dimensional vectors, ~100 languages including Russian; see the "AI Assistant" section.
* **XLM-RoBERTa** — the multilingual version of the RoBERTa model (trained on the CC-100 corpus in 100 languages); the basis of the multilingual-e5-small architecture.
* **query/passage prefixes** — service labels the E5 model requires before the text: `query: ` for the question, `passage: ` for the document.
* **ONNX / ONNX Runtime Web** — the format and execution environment for neural network models in the browser; thanks to them, the model works offline right on the device.
* **RAG** (Retrieval-Augmented Generation) — the "retrieval + answer composition" scheme: the system finds relevant note fragments and assembles an answer from them. In Compendium this works entirely on the device, without a language model.
* **LLM** (Large Language Model) — a large language model: a generative neural network producing coherent text. Not required for Compendium — the assistant's answer is assembled locally from the retrieved fragments.

</details>

### 🗄 Network Synchronization

The Compendium.html files (or index.html, whichever you prefer — both names are listed in the server) and server.js constitute the version with deployment and synchronization over a local network, e.g., via NodeJS. To start the server, type > node server.js in the NodeJS console, and startup messages will appear. The server address can be specified in the PWA from any device on the same network, and you can synchronize with the database; new notes from different devices are added upon synchronization, with duplicate protection — an index is appended to them. Synchronization is always "delta": a note added — it is transferred, a note deleted — it is removed, rather than the whole database each time.

</details>