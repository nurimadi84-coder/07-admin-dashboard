# Финальный отчёт спринта — 6 продуктов модуля

Бренд линейки: **MebelExpress** (мебель на заказ, рынок MVP — Казахстан, KZT).  
SaaS-панель сдачи (идея №6): [`07-admin-dashboard`](./07-admin-dashboard/) → http://localhost:3003

---

## Артефакты сдачи

| # | Артефакт | Путь |
|---|---|---|
| 1 | Скриншот дашборда (KPI + график + таблица) | [`07-admin-dashboard/delivery/dashboard-kpi-chart-table.png`](./07-admin-dashboard/delivery/dashboard-kpi-chart-table.png) |
| 2 | Экспорт CSV (UTF-8 BOM) | [`07-admin-dashboard/delivery/orders_2026-11-13.csv`](./07-admin-dashboard/delivery/orders_2026-11-13.csv) |
| 3 | Этот отчёт | [`SPRINT_REPORT.md`](./SPRINT_REPORT.md) |

Запуск панели:

```bash
cd 07-admin-dashboard
npm install
npm run dev
```

---

## Обзор 6 продуктов спринта

| № | Папка | Продукт | Описание | Ссылка / запуск |
|---|---|---|---|---|
| 1 | [`01-mebel-link`](./01-mebel-link/) | Визитка / лид-форма | Вход в воронку: бренд, оффер, сбор лида | [README](./01-mebel-link/README.md) · http://localhost:3000 |
| 2 | [`02-quiz-calculator`](./02-quiz-calculator/) | Квиз-калькулятор | Пошаговый расчёт стоимости мебели | [README](./02-quiz-calculator/README.md) · http://localhost:3001 |
| 3 | [`03-catalog`](./03-catalog/) | Каталог мягкой мебели | Витрина + быстрый заказ (WhatsApp) | [README](./03-catalog/README.md) · http://localhost:3002 |
| 4 | [`04-restaurant-booking`](./04-restaurant-booking/) | Онлайн-бронирование | Слоты, защита от наложений интервалов | [README](./04-restaurant-booking/README.md) |
| 5 | [`05-media-platform`](./05-media-platform/) | Обучающий видео-портал | Контент / плеер + backend API | [README](./05-media-platform/README.md) |
| 6 | [`06-furniture-platform`](./06-furniture-platform/) | MVP MebelExpress | Цена → заявка → трекинг цеха | [README](./06-furniture-platform/README.md) · Docker `:8080` |

Дополнение сдачи: [`07-admin-dashboard`](./07-admin-dashboard/) — операционная SaaS-панель для идеи №6 ([README](./07-admin-dashboard/README.md)).

---

## 1. MebelExpress Link — [`01-mebel-link`](./01-mebel-link/)

Лендинг-визитка: герой бренда, оффер мгновенной цены, форма лида. Связывает воронку с квизом (`:3001`) и каталогом (`:3002`).  
Стек: Next.js + React.

## 2. Квиз-калькулятор — [`02-quiz-calculator`](./02-quiz-calculator/)

Интерактивный сценарий вместо «пустой» формы: шаги конфигурации → вилка цены. Снижает трение до заявки.  
Стек: Next.js.

## 3. Каталог — [`03-catalog`](./03-catalog/)

Витрина мягкой мебели с карточками и быстрым переходом в заказ. Канал тёплого спроса.  
Стек: Next.js.

## 4. Онлайн-бронирование — [`04-restaurant-booking`](./04-restaurant-booking/)

Продукт модуля про слоты и конфликт интервалов: выбор времени, защита от наложений.  
Стек: Next.js.

## 5. Медиа-платформа — [`05-media-platform`](./05-media-platform/)

Обучающий портал с видеоплеером и backend. Контентная сторона SaaS (онбординг / обучение).  
Стек: Vite/React + FastAPI.

## 6. MebelExpress MVP — [`06-furniture-platform`](./06-furniture-platform/)

Полный контур идеи №6: расчёт цены, заявка (Telegram), опциональный разбор эскиза, публичный трекинг.  
Стек: FastAPI · SQLite · Vanilla JS · Docker.

---

## SaaS-панель (сдача по чек-листу)

**Папка:** [`07-admin-dashboard`](./07-admin-dashboard/)

1. KPI — Выручка, Число заказов, Средний чек, Новые лиды + % роста  
2. График — Неделя / Месяц / Год (Recharts)  
3. Таблица заявок — клиент, услуга/товар, сумма, дата, статус  
4. Интерактивные статусы — Новый / В работе / Оплачен / Отменен  
5. Экспорт CSV — UTF-8 BOM, разделитель `;`  
6. Отчёт спринта — этот файл  

---

## Итог

Модуль закрывает воронку: **визитка → квиз/каталог → MVP цеха → SaaS-аналитика** с контролем KPI, предоплат, дедлайнов и экспортом в Excel.
