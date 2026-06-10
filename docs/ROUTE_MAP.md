# Карта страниц и маршрутов

## Публичная часть

| Маршрут | Назначение |
|---|---|
| `/` | Главная |
| `/wiki` | База знаний, поиск, фильтры |
| `/wiki/articles/:slug` | Карточка статьи |
| `/store` | Каталог товаров |
| `/store/products/:slug` | Карточка товара |
| `/suppliers/apply` | Заявка стать поставщиком |
| `/login` | Вход |
| `/register` | Регистрация пользователя |

## Личный кабинет хозяйства

| Маршрут | Назначение |
|---|---|
| `/dashboard` | Общий дэшборд |
| `/animals` | Список животных |
| `/animals/:id` | Карточка животного |
| `/fields` | Список полей |
| `/fields/:id` | Карточка поля |
| `/recommendations` | Подбор материалов и рекомендации |
| `/orders` | История заказов |
| `/profile` | Профиль |

## Wiki-действия

| Маршрут | Назначение |
|---|---|
| `/wiki/articles/new` | Создание статьи |
| `/wiki/articles/:slug/edit` | Редактирование статьи |
| `/wiki/articles/:id/suggestions` | Предложение правки |
| `/wiki/suggestions/:id/vote` | Голосование |
| `/wiki/articles/:id/comments` | Комментарий |
| `/wiki/articles/:id/rate` | Рейтинг полезности |

## Магазин

| Маршрут | Назначение |
|---|---|
| `/cart` | Корзина |
| `/store/cart/:id` | Добавить товар |
| `/cart/update` | Изменить количество |
| `/orders` | Оформить заказ |

## Поставщик

| Маршрут | Назначение |
|---|---|
| `/suppliers/register` | Регистрация поставщика по коду |
| `/supplier/products` | Товары поставщика |
| `/supplier/products/:id/update` | Обновление товара поставщика |

## Админка

| Маршрут | Назначение |
|---|---|
| `/admin` | Обзор |
| `/admin/articles` | Материалы |
| `/admin/categories` | Разделы Wiki |
| `/admin/sources` | Источники и нормативы |
| `/admin/products` | Товары |
| `/admin/store-categories` | Категории магазина |
| `/admin/orders` | Заказы |
| `/admin/suppliers` | Заявки поставщиков |
| `/admin/users` | Пользователи и роли |
| `/admin/dictionaries` | Справочники кормов/удобрений/СЗР |
| `/admin/comments` | Комментарии |
| `/admin/reports` | Жалобы |
| `/admin/livestock` | Животные пользователей |
| `/admin/fields` | Поля пользователей |
| `/admin/notifications` | Уведомления |
| `/admin/audit` | Журнал действий |
| `/admin/settings` | Настройки сайта |

## API

| Маршрут | Назначение |
|---|---|
| `/api/articles` | Поиск/список статей |
| `/api/articles/:id` | Данные статьи |
| `/api/animals` | Животные текущего пользователя |
| `/api/fields` | Поля текущего пользователя |
