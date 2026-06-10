# Manual checklist

## Вход и роли

- Войти как `admin@agrowiki.local / admin123`; проверить доступ к `/admin`, `/moderation`, `/wiki`, `/store`.
- Войти как `farmer@agrowiki.local / farmer123`; проверить `/dashboard`, `/animals`, `/fields`, `/recommendations`, `/cart`, отсутствие доступа к `/admin`.
- Войти как `editor@agrowiki.local / editor123`; проверить доступ к `/moderation` и редактированию статей, отсутствие доступа к `/admin/users`.
- Войти как `supplier@agrowiki.local / supplier123`; проверить `/supplier/products`, отсутствие доступа к `/admin`.
- Открыть `/cart`, `/orders`, `/dashboard`, `/admin` гостем; должен быть вход или отказ доступа.

## Профиль и реквизиты

- Под пользователем открыть `/profile`: проверить личные данные, роли только для просмотра, историю заказов, животных, поля, материалы и рекомендации.
- Изменить имя/телефон в профиле и убедиться, что изменения сохраняются.
- Сменить пароль с неверным текущим паролем: должна быть понятная ошибка, пароль не меняется.
- Сменить пароль с верным текущим паролем и затем войти заново.
- Под администратором открыть `/admin/settings`, заполнить реквизиты организации и сохранить.
- Оформить заказ и проверить, что реквизиты организации видны в `/orders`, `/profile` и `/admin/orders`.
- Под поставщиком открыть `/supplier/products`, изменить реквизиты поставщика и убедиться, что они видны только этому поставщику и администратору.

## Wiki

- Открыть `/wiki`, найти статью по названию/категории.
- Открыть статью, проверить источники, историю версий, комментарии и рейтинг.
- Под пользователем отправить предложение правки: добавить, заменить или уточнить.
- Проголосовать за предложение: поддержать, против, нужно уточнить.
- Под редактором или модератором открыть `/moderation` и изменить статус предложения.
- Убедиться, что принятие правки создает новую версию статьи.

## Животные

- Под пользователем открыть `/animals`, создать животное с фото через загрузку файла.
- Открыть карточку животного и добавить вес.
- Добавить событие: вакцинация, осмотр или болезнь.
- Добавить рацион кормления.
- Добавить продуктивность: молоко, яйца или привес.
- Добавить документ животного через загрузку файла.
- Проверить поиск по ID, кличке, виду и статусу.

## Поля

- Под пользователем открыть `/fields`, создать поле.
- Открыть карточку поля и добавить работу календаря.
- Добавить внесение удобрения или СЗР.
- Добавить план/факт урожайности и место хранения.
- Проверить поиск по названию, культуре и почве.

## Рекомендации

- Открыть `/recommendations`, выбрать или описать проблему хозяйства.
- Проверить, что выводятся статьи сайта, возможные действия и связанные товары.
- Проверить предупреждение, что материалы справочные и не заменяют специалиста.
- Отметить рекомендацию как принятую, измененную, шаблон или закрытую.

## Магазин

- Открыть `/store` гостем: товары видны, корзина как рабочая функция не показывается, для заказа предлагается вход.
- Войти пользователем, добавить товар в корзину.
- В корзине проверить поиск по товару.
- Изменить количество больше остатка; после сохранения количество должно быть ограничено остатком.
- Оформить заказ и проверить его в `/orders`.
- Под администратором открыть `/admin/orders` и изменить статус заказа.

## Поставщик

- Открыть `/suppliers/apply`, отправить заявку поставщика.
- В заявке поставщика заполнить тип организации, УНП, юридический и почтовый адрес, банк, счет, контактное лицо и категории товаров.
- Под администратором открыть `/admin/suppliers`, одобрить заявку.
- Проверить, что код регистрации показан в админке и email/SMS не отправляются.
- Отклонить отдельную заявку и проверить, что активный код регистрации для нее не остается действующим.
- Зарегистрировать поставщика через `/suppliers/register` по коду.
- Под поставщиком открыть `/supplier/products`, добавить товар с фото через загрузку файла.
- Проверить, что реквизиты из заявки перенеслись в профиль поставщика.
- Под модератором или администратором открыть `/moderation`, опубликовать или отклонить товар.
- Проверить, что поставщик видит только свои товары.

## Админка

- Открыть `/admin`: главная панель должна показывать очереди задач.
- Проверить верхнюю навигацию админки: Панель, Модерация, Открыть сайт, Администратор, Выйти.
- Проверить левое меню с группами: очереди, база знаний, магазин, учет, доступ, служебное.
- `/admin/users`: поиск, бейджи ролей, модальные формы профиля и ролей, блокировка.
- `/admin/products`: поиск, компактная таблица, статус публикации, модальное редактирование, фото только через загрузку.
- `/admin/orders`: состав заказа через отдельное окно, изменение статуса.
- `/admin/sources`: поиск по названию, типу, году и статусу; привязка источника к статье.
- `/admin/notifications`: форма создания сверху, таблица не сжимается боковой формой.
- `/admin/audit`: журнал доступен как служебный раздел, не основной сценарий панели.

## Модерация

- `/moderation`: проверить очереди товаров, предложений правок и жалоб.
- Убедиться, что модерация не дублирует всю админку.
- Проверить действия: опубликовать/отклонить товар, принять/показать рядом/отклонить правку, закрыть жалобу.

## Техническая проверка

```bash
npm run check
node -e "const fs=require('fs');const path=require('path');const ejs=require('ejs');function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory())walk(p);else if(p.endsWith('.ejs'))ejs.compile(fs.readFileSync(p,'utf8'),{filename:p});}}walk('views');console.log('EJS templates compiled');"
```

- Проверить, что `node_modules` не входит в архив/репозиторий.
- Проверить, что `package-lock.json` не содержит внутренних registry-ссылок.
- Проверить, что в `public/uploads`, `public/assets/img` и `storage/uploads` нет сгенерированных изображений, кроме реальных пользовательских загрузок.

## Defence Fix Regression Checklist

Use this block after work from `docs/CURRENT_DEFENCE_FIX_PLAN.md`.

### Editor

- Log in as `editor@agrowiki.local / editor123` and open `/editor`.
- Create a new article with:
  - uploaded cover image;
  - gallery images uploaded as files;
  - video uploaded as a file when supported, or YouTube/Vimeo URL fallback;
  - at least 2-3 sources, including one from `reference_sources` and one manual source;
  - formatted text with headings, list, quote, link, and image.
- Verify the editor form shows previews for cover, gallery, and video before and after saving.
- Save as draft, then publish. The article must actually become public.
- From the editor list, use quick actions: edit, preview, and open published article.
- Edit an older seeded article and add gallery/video/sources without losing existing content.
- Submit invalid data and verify errors appear in the editor form, not as raw JSON or a separate Zod error page.

### Public Wiki Article

- Open the published article from the editor quick link.
- Verify rich content renders safely: headings, lists, quotes, links, gallery, video, and sources.
- Verify HTML is sanitized or otherwise safe before public output.
- Verify version history is collapsible and shows only the latest 3 entries by default.
- Verify comments show only the latest 5 by default, with a "Показать остальные комментарии" action.
- Verify comment sorting/filtering at least by newest/oldest.
- Verify rating and suggest-edit blocks are under the article text, not in a mostly empty right column.
- Toggle the Wiki/materials sidebar closed and open; article width must adapt and the state should persist.
- Verify the `/wiki` bottom block "Последние правки сообщества" shows real data or a useful empty state.

### Supplier Product Media

- Log in as `supplier@agrowiki.local / supplier123` and open `/supplier/products`.
- Create a product with uploaded photo gallery and video or video URL fallback.
- Verify previews are visible in the supplier form.
- Verify the supplier product list has quick actions: open/edit/preview/view in store when published.
- Edit an existing product and add/remove/replace media.
- Open the store product page and verify gallery/video render there.

### Checkout Payment Simulation

- Log in as `farmer@agrowiki.local / farmer123`.
- Add a product to cart, submit checkout details, and proceed to payment.
- Verify the payment step shows masked card number, expiry, CVC, cardholder name, amount, fake processing, and success state.
- Submit invalid payment data and verify errors appear on the payment form.
- After successful payment, verify order payment status is visible in user/admin order views.

### Friendly Errors

- Trigger a short checkout address, invalid URL, invalid editor source, invalid video link, and unsupported upload type.
- Each error must be shown as readable Russian text near the current form or in a clear alert/flash.
- The user must not be dumped onto a raw JSON/Zod error page.
