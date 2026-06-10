# Карта внутренних модулей

## Запуск приложения

| Файл | Роль |
|---|---|
| `server.js` | основная точка запуска сервера |
| `app.js` | совместимость и экспорт Express-приложения |
| `src/app.js` | фабрика Express-приложения, middleware и обработчики ошибок |

## Конфигурация и ядро

| Файл | Роль |
|---|---|
| `src/config/env.js` | переменные окружения приложения и БД |
| `src/config/paths.js` | абсолютные пути к views/public/uploads |
| `src/config/access.js` | роли, группы доступа, права |
| `src/config/navigation.js` | навигация публичной части, дэшборда и админки |
| `src/core/http.js` | async wrapper и HTTP-ошибки |
| `src/core/slugify.js` | единая генерация slug |
| `src/db.js` | пул MySQL и helper-функции query/first/transaction |

## Маршруты

| Файл/папка | Роль |
|---|---|
| `src/routes/index.js` | подключение всех маршрутов приложения |
| `src/routes/home.js` | главная и профиль |
| `src/routes/auth.js` | вход, регистрация, выход |
| `src/routes/wiki.js` | агрегатор маршрутов базы знаний |
| `src/routes/wiki/*` | список статей, карточка, создание/редактирование, предложения, комментарии |
| `src/routes/store.js` | магазин, корзина, заказы |
| `src/routes/supplier.js` | заявка поставщика, регистрация, кабинет поставщика |
| `src/routes/api.js` | REST API для основных сущностей |
| `src/routes/admin.js` | агрегатор админских маршрутов и RBAC для админки/модерации |
| `src/routes/admin/*` | отдельные разделы админ-панели |
| `src/routes/dashboard.js` | агрегатор маршрутов личного кабинета хозяйства |
| `src/routes/dashboard/*` | животные, поля, рекомендации и обзор хозяйства |

## Wiki-разделы

| Файл | Раздел |
|---|---|
| `src/routes/wiki/index.js` | список статей, поиск, фильтры |
| `src/routes/wiki/article.js` | карточка статьи, источники, версии, предложения, комментарии |
| `src/routes/wiki/create.js` | создание статьи |
| `src/routes/wiki/edit.js` | редактирование статьи и новая версия |
| `src/routes/wiki/interactions.js` | предложения правок, голосование, комментарии, рейтинг, жалобы |
| `src/routes/wiki/shared.js` | общие схемы валидации и проверка права на редактирование |

## Админские разделы

| Файл | Раздел |
|---|---|
| `src/routes/admin/overview.js` | обзор админки |
| `src/routes/admin/moderation.js` | модерация предложений и жалоб |
| `src/routes/admin/products.js` | товары |
| `src/routes/admin/users.js` | пользователи и роли |
| `src/routes/admin/suppliers.js` | заявки поставщиков |
| `src/routes/admin/content.js` | статьи и разделы Wiki |
| `src/routes/admin/orders-settings.js` | заказы и настройки сайта |
| `src/routes/admin/sources-dictionaries.js` | источники, нормативы, корма, удобрения и СЗР |
| `src/routes/admin/community.js` | комментарии, жалобы, аудит, уведомления |
| `src/routes/admin/farm.js` | животные и поля пользователей |
| `src/routes/admin/store-categories.js` | категории магазина |

## Дэшборды

| Файл | Раздел |
|---|---|
| `src/routes/dashboard/overview.js` | обзор хозяйства |
| `src/routes/dashboard/animals.js` | животные, события, вес, продуктивность, рационы, документы |
| `src/routes/dashboard/fields.js` | поля, операции, внесения, урожайность |
| `src/routes/dashboard/recommendations.js` | подбор материалов и статусы рекомендаций |

## Скрипты

| Файл | Роль |
|---|---|
| `scripts/db-helpers.js` | общая конфигурация для setup/backup/restore |
| `scripts/setup-db.js` | создание БД, схема, стартовые данные |
| `scripts/backup-db.js` | ручной SQL-бэкап |
| `scripts/restore-db.js` | ручное восстановление SQL-бэкапа |
| `scripts/check-js.js` | быстрая проверка синтаксиса JS-файлов |
