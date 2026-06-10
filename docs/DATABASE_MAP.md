# Карта базы данных

## Пользователи и доступ

- `users` — пользователи.
- `farms` — хозяйства пользователей.
- `roles` — роли.
- `permissions` — права.
- `role_permissions` — связи ролей и прав.
- `user_roles` — роли пользователей.

## База знаний

- `article_categories` — разделы и категории Wiki.
- `articles` — статьи.
- `article_versions` — история версий.
- `reference_sources` — общий справочник источников и нормативов.
- `article_sources` — источники конкретной статьи.
- `suggestions` — предложения правок.
- `suggestion_votes` — голосование за правки.
- `comments` — комментарии.
- `ratings` — оценка полезности.
- `reports` — жалобы.

## Животноводство

- `animals` — карточки животных.
- `animal_documents` — документы и справки.
- `animal_weights` — история веса.
- `animal_events` — события.
- `feeding_plans` — рационы.
- `animal_productivity` — продуктивность.

## Растениеводство

- `fields` — поля.
- `crop_cycles` — история культур и севооборот.
- `field_operations` — календарь работ.
- `field_inputs` — внесения удобрений/СЗР/семян/полива.
- `harvests` — план/факт урожайности и хранение.

## Рекомендации

- `recommendations` — рекомендации и подбор материалов по данным хозяйства.
- `feed_items` — справочник кормов.
- `agro_inputs` — справочник удобрений, СЗР, семян и воды.

## Магазин и поставщики

- `product_categories` — категории товаров.
- `products` — товары.
- `orders` — заказы.
- `order_items` — позиции заказа.
- `supplier_applications` — заявки поставщиков.
- `supplier_invites` — коды регистрации поставщиков.

## Сервисные таблицы

- `notifications` — уведомления.
- `site_settings` — настройки сайта.
- `email_outbox` — исходящие письма без фактической отправки.
- `audit_logs` — журнал действий.
