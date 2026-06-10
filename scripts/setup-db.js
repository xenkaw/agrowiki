const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { hashPassword } = require('../src/security');
const { env, mysqlConnectionConfig, normalizeSchemaDatabase } = require('./db-helpers');

const config = mysqlConnectionConfig({ multipleStatements: true });
const dbName = env.db.name;

async function main() {
  const root = await mysql.createConnection(config);
  await root.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await root.end();

  const connection = await mysql.createConnection({ ...config, database: dbName });
  const schema = normalizeSchemaDatabase(fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8'));
  await connection.query(schema);

  await seed(connection);
  await connection.end();
  console.log(`База ${dbName} подготовлена.`);
}

async function insertAndId(connection, sql, params) {
  const [result] = await connection.execute(sql, params);
  return result.insertId;
}

async function seed(connection) {
  const permissions = [
    ['articles.create', 'Создание статей'], ['articles.moderate', 'Модерация статей'], ['suggestions.vote', 'Голосование'], ['dashboard.manage', 'Учет хозяйства'], ['shop.manage', 'Управление магазином'], ['suppliers.manage', 'Управление поставщиками'], ['sources.manage', 'Управление источниками'], ['admin.access', 'Админ-панель']
  ];
  for (const item of permissions) await connection.execute('INSERT INTO permissions (slug, name) VALUES (?, ?)', item);

  const roles = [
    ['guest', 'Гость'], ['user', 'Пользователь'], ['author', 'Автор'], ['supplier', 'Поставщик'], ['editor', 'Редактор/Эксперт'], ['moderator', 'Модератор'], ['admin', 'Администратор']
  ];
  for (const item of roles) await connection.execute('INSERT INTO roles (slug, name) VALUES (?, ?)', item);
  const [roleRows] = await connection.query('SELECT id, slug FROM roles');
  const roleMap = Object.fromEntries(roleRows.map((r) => [r.slug, r.id]));
  const [permRows] = await connection.query('SELECT id, slug FROM permissions');
  const permMap = Object.fromEntries(permRows.map((p) => [p.slug, p.id]));
  const rolePermissions = {
    user: ['suggestions.vote','dashboard.manage'],
    author: ['articles.create','suggestions.vote','dashboard.manage'],
    editor: ['articles.create','articles.moderate','suggestions.vote','dashboard.manage'],
    moderator: ['articles.moderate','suggestions.vote','dashboard.manage'],
    supplier: ['shop.manage'],
    admin: Object.keys(permMap)
  };
  for (const [role, perms] of Object.entries(rolePermissions)) for (const perm of perms) await connection.execute('INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)', [roleMap[role], permMap[perm]]);

  const adminId = await insertAndId(connection, 'INSERT INTO users (name, email, phone, password_hash, reputation, email_verified_at) VALUES (?, ?, ?, ?, ?, NOW())', ['Администратор', 'admin@agrowiki.local', '+375290000001', hashPassword('admin123'), 100]);
  const farmerId = await insertAndId(connection, 'INSERT INTO users (name, email, phone, password_hash, reputation, email_verified_at) VALUES (?, ?, ?, ?, ?, NOW())', ['Иван Петров', 'farmer@agrowiki.local', '+375290000002', hashPassword('farmer123'), 24]);
  const editorId = await insertAndId(connection, 'INSERT INTO users (name, email, phone, password_hash, reputation, email_verified_at) VALUES (?, ?, ?, ?, ?, NOW())', ['Ветеринарный эксперт', 'editor@agrowiki.local', '+375290000003', hashPassword('editor123'), 80]);
  const supplierId = await insertAndId(connection, 'INSERT INTO users (name, email, phone, password_hash, reputation, email_verified_at) VALUES (?, ?, ?, ?, ?, NOW())', ['Поставщик «БелКорм»', 'supplier@agrowiki.local', '+375290000004', hashPassword('supplier123'), 10]);
  for (const role of ['admin','editor','moderator','author','user']) await connection.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [adminId, roleMap[role]]);
  for (const role of ['user','author']) await connection.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [farmerId, roleMap[role]]);
  for (const role of ['editor','author','user']) await connection.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [editorId, roleMap[role]]);
  for (const role of ['supplier','user']) await connection.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [supplierId, roleMap[role]]);

  await connection.execute(
    `INSERT INTO supplier_profiles
      (user_id, organization_type, organization_name, unp, legal_address, postal_address, bank_account, bank_name, bank_bic, contact_person, contact_position, phone, email, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      supplierId,
      'ooo',
      'ООО «БелКорм Учебный»',
      '190000001',
      '220000, Минская область, Минский район, учебная ул., 1',
      '220000, г. Минск, а/я 10',
      'BY00TEST00000000000000000000',
      'ОАО «Учебный Банк»',
      'TESTBY2X',
      'Андрей Климов',
      'Менеджер по продажам',
      '+375290000004',
      'supplier@agrowiki.local',
      'active'
    ]
  );

  const farmId = await insertAndId(connection, 'INSERT INTO farms (user_id, name, region, farm_type) VALUES (?, ?, ?, ?)', [farmerId, 'АгроКомплекс «Заря»', 'Минская область', 'mixed']);

  const catData = [
    ['livestock','КРС','krs'], ['livestock','Свиньи','svini'], ['livestock','Птица','ptica'], ['livestock','Кормление','kormlenie'], ['livestock','Болезни','bolezni'],
    ['crops','Пшеница','pshenica'], ['crops','Картофель','kartofel'], ['crops','Кукуруза','kukuruza'], ['crops','Почвы','pochvy'], ['crops','СЗР','szr']
  ];
  const cats = {};
  for (const [section, name, slug] of catData) cats[slug] = await insertAndId(connection, 'INSERT INTO article_categories (section, name, slug) VALUES (?, ?, ?)', [section, name, slug]);

  const sourceSeed = [
    ['tnpa_rb', 'Технические нормативные правовые акты Республики Беларусь', 'СТБ/ГОСТ/ТКП', '2026', 'Проверять актуальность перед применением', 'БелГИСС', 'https://belgiss.by/', 'Справочник статусов и обозначений ТНПА для материалов AgroWiki.'],
    ['methodical', 'Методические рекомендации профильных учреждений', 'МР-АПК', '2026', 'Действует как справочный материал', 'Профильные учреждения АПК', 'https://example.local/source', 'Используется для базовых материалов и внутренних чек-листов.'],
    ['scientific_article', 'Nutrient Requirements of Dairy Cattle', 'NAP/NCBI', '2021', 'Научный источник', 'National Academies / NCBI', 'https://www.ncbi.nlm.nih.gov/books/NBK600603/', 'Научная база для питания молочного скота.'],
    ['web', 'MSD Veterinary Manual', 'Vet Manual', '2026', 'Справочник', 'MSD/Merck', 'https://www.merckvetmanual.com/', 'Ветеринарная справочная информация для проверки терминов.'],
    ['web', 'WOAH standards and manuals', 'WOAH', '2026', 'Справочник', 'WOAH', 'https://www.woah.org/', 'Международные стандарты по болезням и биобезопасности.']
  ];
  const sourceIds = {};
  for (const src of sourceSeed) {
    const id = await insertAndId(connection, 'INSERT INTO reference_sources (source_type, title, designation, source_year, source_status, publisher, official_url, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', src);
    sourceIds[src[1]] = id;
  }
  const defaultSourceId = sourceIds['Методические рекомендации профильных учреждений'];

  const articles = [
    {
      category: 'bolezni', slug: 'profilaktika-mastita-krs-zima', title: 'Профилактика мастита у КРС в зимний период', score: 98,
      summary: 'Комплексный подход к предотвращению мастита в условиях зимнего содержания: гигиена вымени, микроклимат, подстилка и регулярный мониторинг.',
      content: 'Мастит — воспаление молочной железы, которое снижает продуктивность стада и качество молока. Зимой риск повышается из-за влажной подстилки, сквозняков, резких перепадов температуры и недостаточной гигиены доения.\nПрофилактика строится на санитарии, контроле микроклимата и регулярном мониторинге состояния вымени. В журнале животного важно фиксировать соматические клетки, отклонения удоя, осмотры и обработки.\nДля снижения риска ежедневно обновляют сухую подстилку, проводят преддоильную обработку сосков, используют индивидуальные салфетки и контролируют вакуум доильного оборудования.'
    },
    {
      category: 'pshenica', slug: 'sroki-seva-ozimoy-pshenicy', title: 'Оптимальные сроки сева озимой пшеницы', score: 86,
      summary: 'Как подобрать сроки сева с учетом региона, влаги, предшественника, сорта и планируемого периода кущения.',
      content: 'Срок сева озимой пшеницы выбирают так, чтобы растения успели сформировать продуктивные побеги и устойчивую корневую систему до зимовки.\nПри раннем севе возрастает риск перерастания и поражения болезнями, при позднем — снижается зимостойкость и потенциал урожайности.\nВ карточке поля фиксируют предшественник, влажность почвы, планируемую норму высева и фактическую дату операции.'
    },
    {
      category: 'kormlenie', slug: 'normy-kormleniya-porosyat-otyemyshey', title: 'Нормы кормления поросят-отъемышей', score: 92,
      summary: 'Сбалансированный рацион после отъема, ввод престартера, контроль стресса и поэтапная смена кормов.',
      content: 'Период после отъема сопровождается стрессом и изменением потребления корма. Рацион должен быть стабильным, хорошо поедаемым и безопасным по микробиологическим показателям.\nПереход на новый корм проводят постепенно. В журнале партии фиксируют среднесуточный привес, падеж, признаки диареи и фактическое потребление.\nДля оценки эффективности учитывают стоимость корма на килограмм привеса и состояние молодняка.'
    }
  ];
  for (const a of articles) {
    const articleId = await insertAndId(connection, 'INSERT INTO articles (category_id, author_id, slug, title, summary, image_url, content, status, usefulness_score, is_expert_checked, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, "published", ?, 1, NOW())', [cats[a.category], editorId, a.slug, a.title, a.summary, a.image || null, a.content, a.score]);
    await connection.execute('INSERT INTO article_versions (article_id, user_id, version_no, title, content, change_note) VALUES (?, ?, 1, ?, ?, ?)', [articleId, editorId, a.title, a.content, 'Базовая редакция']);
    await connection.execute('INSERT INTO article_sources (article_id, source_id, source_type, title, source_year, source_status, official_url) VALUES (?, ?, ?, ?, ?, ?, ?)', [articleId, defaultSourceId, 'methodical', 'Методические рекомендации профильных учреждений', '2026', 'Актуально', 'https://example.local/source']);
  }

  const extraArticles = [
    ['krs','identifikaciya-i-uchet-krs','Идентификация и учет КРС','Как вести карточки животных, фиксировать номера, возраст, статус и ключевые события по каждой голове.'],
    ['krs','komfortnaya-zona-otdyha-dlya-korov','Зона отдыха для дойных коров','Подстилка, ширина стойла, сухость покрытия и регулярная уборка как факторы здоровья вымени и копыт.'],
    ['krs','vaktsinaciya-krs-plan','Вакцинация КРС: составление плана','Как составить годовой план вакцинации стада, выбрать препараты и зафиксировать обработки в журнале животного.'],
    ['krs','vosproizvodstvo-krs-osemenenie','Воспроизводство КРС и осеменение','Обнаружение охоты, сроки осеменения, фиксация стельности и организация отёлов в хозяйстве.'],
    ['bolezni','kontrol-kopyt-u-doynogo-stada','Контроль копыт у дойного стада','Профилактические осмотры, обработка копыт и фиксация хромоты в журнале событий.'],
    ['kormlenie','racion-doynoy-korovy-po-udoyu','Рацион дойной коровы по удою','Корректировка сухого вещества, энергии, протеина и минеральной части с учетом продуктивности.'],
    ['kormlenie','voda-v-racione-zhivotnyh','Вода в рационе животных','Качество и доступность воды напрямую влияют на потребление корма, удой и общее состояние животных.'],
    ['kormlenie','mineralnye-dobavki-zhivotnym','Минеральные и витаминные добавки','Кальций, фосфор, магний и витамины в рационах молочных коров, свиней и птицы по фазам продуктивности.'],
    ['svini','mikroklimat-v-svinarnike','Микроклимат в свинарнике','Температура, вентиляция, влажность и плотность посадки для снижения стресса и падежа.'],
    ['svini','profilaktika-diarei-u-porosyat','Профилактика диареи у поросят','Гигиена секций, плавная смена корма, контроль воды и своевременная изоляция слабых животных.'],
    ['ptica','svetovoy-rezhim-dlya-nesushek','Световой режим для несушек','Продолжительность светового дня и стабильность режима для поддержания яйценоскости.'],
    ['ptica','yayzenoskost-kur-uchet','Яйценоскость кур: учет и анализ','Как фиксировать яйценоскость по поголовью, рассчитывать процент несушек и выявлять спад продуктивности.'],
    ['ptica','biosafety-pticevodstvo','Биобезопасность в птицеводстве','Зонирование, санитарные разрывы, сменная одежда и контроль доступа в птичник.'],
    ['pshenica','podgotovka-pochvy-pod-pshenicu','Подготовка почвы под пшеницу','Оценка предшественника, влаги, структуры почвы и сроков обработки перед посевом.'],
    ['pshenica','azotnye-podkormki-pshenicy','Азотные подкормки пшеницы','Планирование подкормок по фазам развития, состоянию посевов и погодным условиям.'],
    ['pshenica','uborka-ozimoy-pshenicy','Уборка озимой пшеницы','Определение готовности культуры к уборке, сроки жатвы, контроль потерь и оформление урожая.'],
    ['kartofel','posadka-kartofelya-i-gustota','Посадка картофеля и густота стояния','Глубина посадки, схема рядов и качество семенного материала для равномерных всходов.'],
    ['kartofel','bolezni-kartofelya-fitoftora','Болезни картофеля: фитофтороз и альтернариоз','Симптомы, сроки первых обработок, выбор фунгицидов и регистрация в журнале СЗР.'],
    ['kartofel','hranenie-kartofelya-posle-uborki','Хранение картофеля после уборки','Подсушивание, лечебный период, вентиляция и контроль температуры в хранилище.'],
    ['kukuruza','kukuruza-na-silos-fazy-uborki','Кукуруза на силос: фазы уборки','Определение сроков уборки по сухому веществу и состоянию зерна для качества силоса.'],
    ['pochvy','osnovnye-pokazateli-analiza-pochvy','Основные показатели анализа почвы','pH, гумус, фосфор, калий и структура как база для плана удобрений.'],
    ['szr','zhurnal-primeneniya-szr','Журнал применения СЗР','Фиксация препарата, дозы, культуры, даты, погоды и исполнителя для контроля обработок.'],
    ['szr','bezopasnost-pri-rabote-s-udobreniyami','Безопасность при работе с удобрениями','Хранение, маркировка, средства защиты и учет остатков на складе хозяйства.']
  ];
  const articleImages = {};
  for (const [index, [category, slug, title, summary]] of extraArticles.entries()) {
    const content = `${summary}
Перед выполнением работ данные сверяют с состоянием участка или группы животных. В карточке учета фиксируют дату, ответственного, фактические показатели и замечания.
Для базового контента указывается источник, редакция и статус применения, а спорные практические рекомендации отправляются на обсуждение через предложения правок.`;
    const articleId = await insertAndId(connection, 'INSERT INTO articles (category_id, author_id, slug, title, summary, image_url, content, status, usefulness_score, is_expert_checked, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, "published", ?, 1, NOW())', [cats[category], editorId, slug, title, summary, articleImages[category] || null, content, 80 + (index % 12)]);
    await connection.execute('INSERT INTO article_versions (article_id, user_id, version_no, title, content, change_note) VALUES (?, ?, 1, ?, ?, ?)', [articleId, editorId, title, content, 'Базовая редакция']);
    await connection.execute('INSERT INTO article_sources (article_id, source_id, source_type, title, source_year, source_status, official_url) VALUES (?, ?, ?, ?, ?, ?, ?)', [articleId, defaultSourceId, 'methodical', 'Методические рекомендации профильных учреждений', '2026', 'Актуально', 'https://example.local/source']);
  }
  const mastitis = (await connection.execute('SELECT id FROM articles WHERE slug = ?', ['profilaktika-mastita-krs-zima']))[0][0].id;
  await connection.execute('INSERT INTO suggestions (article_id, user_id, type, fragment, proposed_text, justification, source_title) VALUES (?, ?, ?, ?, ?, ?, ?)', [mastitis, farmerId, 'add', 'Профилактика', 'Добавить чек-лист преддоильной подготовки для дояра: осмотр вымени, очистка, предсдаивание, обработка, подключение аппарата.', 'Чек-лист помогает закрепить одинаковый порядок действий для смены.', 'Внутренний регламент хозяйства']);
  await connection.execute('INSERT INTO comments (article_id, user_id, body) VALUES (?, ?, ?)', [mastitis, farmerId, 'В хозяйстве удобно использовать отдельный журнал осмотров по группе риска.']);
  await connection.execute('INSERT INTO ratings (article_id, user_id, score) VALUES (?, ?, ?)', [mastitis, farmerId, 5]);

  const animals = [
    ['RU-100234','Зорька','КРС','Голштинская','2023-04-12','lactation',580], ['RU-100235','Милка','КРС','Голштинская','2022-03-08','lactation',610], ['RU-100236','Буренка','КРС','Айрширская','2024-02-17','dry',490], ['RU-100237','Ночка','КРС','Голштинская','2021-11-04','sick',650], ['RU-100238','Борька','КРС','Герефордская','2025-01-20','fattening',320]
  ];
  const animalIds = [];
  for (const a of animals) {
    const id = await insertAndId(connection, 'INSERT INTO animals (farm_id, identifier, name, species, breed, birth_date, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [farmId, ...a.slice(0,6)]);
    animalIds.push(id);
    await connection.execute('INSERT INTO animal_weights (animal_id, weight_kg, measured_at) VALUES (?, ?, CURDATE())', [id, a[6]]);
    await connection.execute('INSERT INTO animal_productivity (animal_id, metric, value, measured_at) VALUES (?, "milk_l", ?, CURDATE())', [id, a[5] === 'lactation' ? 24 + animalIds.length * 2 : 0.1]);
  }
  await connection.execute('INSERT INTO animal_events (animal_id, event_type, event_date, title, description) VALUES (?, "inspection", CURDATE(), "Осмотр ветеринаром", "Состояние стабильное")', [animalIds[0]]);
  await connection.execute('INSERT INTO animal_events (animal_id, event_type, event_date, title, description) VALUES (?, "vaccination", DATE_SUB(CURDATE(), INTERVAL 10 DAY), "Плановая вакцинация", "Запись добавлена в журнал")', [animalIds[0]]);
  await connection.execute('INSERT INTO feeding_plans (farm_id, animal_id, title, feed_items, norm_text, notes) VALUES (?, ?, ?, ?, ?, ?)', [farmId, animalIds[0], 'Рацион дойной группы', 'Сенаж, силос, концентраты, минеральная добавка', 'По продуктивности и массе', 'Контроль по остаткам корма']);
  await connection.execute('INSERT INTO animal_documents (animal_id, title, document_type, file_url, note) VALUES (?, ?, ?, ?, ?)', [animalIds[0], 'Ветеринарная справка', 'vet_certificate', null, 'Плановый осмотр без ограничений']);

  const fields = [
    ['Поле «Северное»','Уч. 1',120,'Суглинок','Озимая пшеница','Скипетр','Вегетация',48], ['Поле «Южное»','Уч. 2',85,'Чернозем','Кукуруза на силос','Краснодарский 194 МВ','Всходы',360], ['Поле «Западное»','Уч. 3',150,'Супесь','Картофель','Гала','Посадка',280]
  ];
  const fieldIds = [];
  for (const f of fields) {
    const id = await insertAndId(connection, 'INSERT INTO fields (farm_id, name, code, area_ha, soil_type) VALUES (?, ?, ?, ?, ?)', [farmId, f[0], f[1], f[2], f[3]]);
    fieldIds.push(id);
    const cycleId = await insertAndId(connection, 'INSERT INTO crop_cycles (field_id, crop, variety, season_year, phase, planned_yield) VALUES (?, ?, ?, YEAR(CURDATE()), ?, ?)', [id, f[4], f[5], f[6], f[7]]);
    await connection.execute('INSERT INTO harvests (field_id, crop_cycle_id, planned_value, unit, storage_place) VALUES (?, ?, ?, ?, ?)', [id, cycleId, f[7], 'ц/га', 'Склад хозяйства']);
  }
  await connection.execute('INSERT INTO field_operations (field_id, operation_type, operation_date, title, amount, weather_note) VALUES (?, "fertilizing", DATE_SUB(CURDATE(), INTERVAL 5 DAY), "Внесение азотного удобрения", "120 кг/га", "Без осадков")', [fieldIds[0]]);
  await connection.execute('INSERT INTO field_operations (field_id, operation_type, operation_date, title, amount) VALUES (?, "treatment", DATE_SUB(CURDATE(), INTERVAL 12 DAY), "Контроль сорняков", "1.2 л/га")', [fieldIds[0]]);
  await connection.execute('INSERT INTO field_inputs (field_id, input_type, title, amount, applied_at, note) VALUES (?, "fertilizer", "Аммиачная селитра", "120 кг/га", DATE_SUB(CURDATE(), INTERVAL 5 DAY), "Внесено по влажной почве")', [fieldIds[0]]);
  await connection.execute('INSERT INTO field_inputs (field_id, input_type, title, amount, applied_at, note) VALUES (?, "plant_protection", "Гербицид", "1.2 л/га", DATE_SUB(CURDATE(), INTERVAL 12 DAY), "Погодные условия в норме")', [fieldIds[0]]);
  await connection.execute('UPDATE harvests SET actual_value = ?, harvested_at = DATE_SUB(CURDATE(), INTERVAL 30 DAY) WHERE field_id = ? LIMIT 1', [51.5, fieldIds[0]]);

  const productCats = [['Корма','feeds'], ['Сено и подстилка','hay'], ['Удобрения','fertilizers'], ['СЗР','plant-protection'], ['Семена','seeds']];
  const productCatIds = {};
  for (const [name, slug] of productCats) productCatIds[slug] = await insertAndId(connection, 'INSERT INTO product_categories (name, slug) VALUES (?, ?)', [name, slug]);
  const products = [
    [productCatIds.feeds, supplierId, 'Комбикорм для дойных коров', 'kombikorm-doynye-korovy', 'Сбалансированный корм для молочного стада.', 38.50, 120, 'меш.', null],
    [productCatIds.feeds, supplierId, 'Престартер для телят', 'prestarter-telyata', 'Корм для плавного запуска потребления после молочного периода.', 45.00, 80, 'меш.', null],
    [productCatIds.fertilizers, null, 'Аммиачная селитра', 'ammiachnaya-selitra', 'Азотное удобрение для зерновых и кормовых культур.', 92.00, 60, 'меш.', null],
    [productCatIds['plant-protection'], null, 'Гербицид для зерновых', 'gerbicid-zernovye', 'Средство для контроля сорной растительности.', 128.00, 35, 'кан.', null],
    [productCatIds.seeds, null, 'Семена кукурузы', 'semena-kukuruzy', 'Гибрид для силоса и зерна.', 210.00, 24, 'пак.', null],
    [productCatIds.hay, supplierId, 'Сухая подстилка', 'suhaya-podstilka', 'Материал для поддержания сухих мест отдыха животных.', 18.00, 200, 'тюк', null]
  ];
  const productIds = [];
  for (const p of products) productIds.push(await insertAndId(connection, 'INSERT INTO products (category_id, supplier_id, title, slug, description, price, stock_qty, unit, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', p));


  const feedDirectory = [
    ['Сенаж злаково-бобовый', 'roughage', 'кг', 'Основа рациона для жвачных; контролировать сухое вещество и качество заготовки.', defaultSourceId, 1],
    ['Силос кукурузный', 'silage', 'кг', 'Источник энергии для молочного стада и откорма; учитывать кислотность и запах.', defaultSourceId, 1],
    ['Комбикорм для дойных коров', 'concentrate', 'кг', 'Использовать по продуктивности, массе и фактическому потреблению сухого вещества.', sourceIds['Nutrient Requirements of Dairy Cattle'], 1],
    ['Минеральная добавка', 'mineral', 'кг', 'Подбирать по анализу рациона и фазе продуктивности.', defaultSourceId, 1]
  ];
  for (const item of feedDirectory) await connection.execute('INSERT INTO feed_items (title, feed_type, unit, nutrient_note, source_id, is_active) VALUES (?, ?, ?, ?, ?, ?)', item);
  const agroInputDirectory = [
    ['Аммиачная селитра', 'fertilizer', 'кг', 'Азот', 'Применять по плану питания культуры и погодным условиям.', defaultSourceId, 1],
    ['Гербицид для зерновых', 'plant_protection', 'л', 'Действующее вещество уточняется по препарату', 'Фиксировать культуру, дозу, дату, погоду и исполнителя.', defaultSourceId, 1],
    ['Семена кукурузы', 'seed', 'пак.', 'Гибрид', 'Учитывать регион, ФАО и назначение посева.', defaultSourceId, 1],
    ['Поливная вода', 'water', 'м³', '', 'Контролировать расход и влажность почвы.', defaultSourceId, 1]
  ];
  for (const item of agroInputDirectory) await connection.execute('INSERT INTO agro_inputs (title, input_type, unit, active_substance, application_note, source_id, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)', item);

  await connection.execute('INSERT INTO recommendations (farm_id, target_type, target_id, priority, title, reason, action_text, source_note, product_id) VALUES (?, "animal", ?, "high", ?, ?, ?, ?, ?)', [farmId, animalIds[0], 'Скорректировать рацион дойного стада', 'За последние дни зафиксировано снижение удоя при изменении погодных условий. Текущий рацион стоит сверить с фактической продуктивностью.', 'Проверить сухое вещество рациона, скорректировать долю концентратов и внести запись в план кормления.', 'Основано на данных продуктивности и справочнике кормления.', productIds[0]]);

  await connection.execute('INSERT INTO recommendations (farm_id, target_type, target_id, priority, title, reason, action_text, source_note, product_id) VALUES (?, "field", ?, "medium", ?, ?, ?, ?, ?)', [farmId, fieldIds[0], 'Проверить азотное питание на поле «Северное»', 'После последней операции прошло несколько дней, фаза культуры требует контроля питания.', 'Провести осмотр посевов и запланировать листовую диагностику.', 'Основано на календаре операций поля.', productIds[2]]);

  await connection.execute('INSERT INTO recommendations (farm_id, target_type, target_id, priority, title, reason, action_text, source_note, product_id) VALUES (?, "shop", NULL, "low", ?, ?, ?, ?, ?)', [farmId, 'Пополнить запас престартера для телят', 'При текущем расходе остатка хватит на несколько дней.', 'Добавить товар в ближайший заказ.', 'Основано на складском остатке и группе молодняка.', productIds[1]]);

  const sellerRequisites = {
    organization_name: 'Государственное учебное предприятие «AgroWiki»',
    unp: '190000000',
    legal_address: '220000, г. Минск, учебный проспект, 1',
    postal_address: '220000, г. Минск, учебный проспект, 1',
    bank_account: 'BY00TEST00000000000000000001',
    bank_name: 'ОАО «Учебный Банк»',
    bank_bic: 'TESTBY2X',
    phone: '+375290000000',
    email: 'support@agrowiki.local',
    responsible_person: 'Администратор AgroWiki',
    basis: 'Справочная информация для оформления заказа'
  };
  await connection.execute(
    'INSERT INTO orders (user_id, status, total, customer_name, phone, customer_email, address, delivery_method, comment, seller_requisites, buyer_snapshot) VALUES (?, "confirmed", 83.50, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      farmerId,
      'Иван Петров',
      '+375290000002',
      'farmer@agrowiki.local',
      'Минская область, склад хозяйства',
      'Доставка по согласованию',
      'Доставка в первой половине дня',
      JSON.stringify(sellerRequisites),
      JSON.stringify({
        customer_name: 'Иван Петров',
        phone: '+375290000002',
        email: 'farmer@agrowiki.local',
        address: 'Минская область, склад хозяйства',
        delivery_method: 'Доставка по согласованию'
      })
    ]
  );
  const [orderRows] = await connection.query('SELECT id FROM orders ORDER BY id DESC LIMIT 1');
  await connection.execute('INSERT INTO order_items (order_id, product_id, title, price, quantity) VALUES (?, ?, ?, ?, ?)', [orderRows[0].id, productIds[0], 'Комбикорм для дойных коров', 38.50, 1]);
  await connection.execute('INSERT INTO order_items (order_id, product_id, title, price, quantity) VALUES (?, ?, ?, ?, ?)', [orderRows[0].id, productIds[1], 'Престартер для телят', 45.00, 1]);

  await connection.execute('INSERT INTO reports (user_id, target_type, target_id, reason, details, status) VALUES (?, "article", ?, "unreliable", "Нужно уточнить ссылку на источник", "new")', [farmerId, mastitis]);
  await connection.execute('INSERT INTO notifications (user_id, title, body) VALUES (?, ?, ?)', [farmerId, 'Проверить рацион', 'Есть новая рекомендация по дойной группе.']);

  // ════════════════════════════════════════════════════════════════════
  // REFERENCE DATA — admin-managed dropdowns (species, breeds, crops, soils)
  // ════════════════════════════════════════════════════════════════════
  const speciesSeed = [
    ['КРС', 'krs', '🐄', 'Крупный рогатый скот — молочный и мясной', 10],
    ['Свиньи', 'svini', '🐖', 'Свиноводство — мясное и племенное направление', 20],
    ['Птица', 'ptica', '🐔', 'Куры, утки, гуси, индейка', 30],
    ['Овцы', 'ovcy', '🐑', 'Овцеводство — мясо-шерстное направление', 40],
    ['Козы', 'kozy', '🐐', 'Козоводство — молочное и пуховое направление', 50],
    ['Лошади', 'loshadi', '🐎', 'Коневодство — рабочие и спортивные', 60]
  ];
  const speciesMap = {};
  for (const s of speciesSeed) {
    speciesMap[s[1]] = await insertAndId(connection, 'INSERT INTO animal_species (name, slug, icon, description, sort_order) VALUES (?, ?, ?, ?, ?)', s);
  }

  const breedsSeed = [
    // КРС — dairy
    ['krs', 'Голштинская', 'dairy', 'Высокопродуктивная молочная порода, наиболее распространена в товарном молочном скотоводстве'],
    ['krs', 'Айрширская', 'dairy', 'Молочная порода с хорошей жирностью молока, устойчива к холоду'],
    ['krs', 'Чёрно-пёстрая', 'dairy', 'Распространённая молочная порода в Беларуси'],
    ['krs', 'Симментальская', 'universal', 'Универсальная — молоко и мясо'],
    ['krs', 'Герефордская', 'meat', 'Мясная порода с хорошим качеством мяса'],
    ['krs', 'Абердин-ангусская', 'meat', 'Высококачественное мраморное мясо'],
    ['krs', 'Лимузинская', 'meat', 'Мясная порода с большим выходом мяса'],
    ['krs', 'Красная белорусская', 'universal', 'Местная порода, адаптирована к условиям Беларуси'],
    // Свиньи
    ['svini', 'Йоркшир (крупная белая)', 'meat', 'Мясная порода с хорошим выходом'],
    ['svini', 'Ландрас', 'meat', 'Высокая скороспелость, хорошее качество мяса'],
    ['svini', 'Дюрок', 'meat', 'Мраморное мясо, высокая выносливость'],
    ['svini', 'Белорусская крупная белая', 'universal', 'Местная порода'],
    ['svini', 'Белорусская мясная', 'meat', 'Беконного направления'],
    ['svini', 'Пьетрен', 'meat', 'Постное мясо, низкая жирность'],
    // Птица
    ['ptica', 'Леггорн', 'egg', 'Яичная порода кур, высокая яйценоскость'],
    ['ptica', 'Род-Айланд', 'egg', 'Универсальная порода кур'],
    ['ptica', 'Хайсекс белый', 'egg', 'Яичный кросс, до 320 яиц в год'],
    ['ptica', 'Хайсекс коричневый', 'egg', 'Яичный кросс с коричневой скорлупой'],
    ['ptica', 'РОСС-308 (бройлер)', 'meat', 'Мясной кросс быстрого откорма'],
    ['ptica', 'КОББ-500 (бройлер)', 'meat', 'Мясной кросс'],
    ['ptica', 'Пекинская утка', 'meat', 'Мясная порода уток'],
    ['ptica', 'Гусь Линда', 'meat', 'Мясная порода гусей'],
    // Овцы
    ['ovcy', 'Романовская', 'universal', 'Шубная порода с высокой плодовитостью'],
    ['ovcy', 'Прекос', 'wool', 'Тонкорунная мясо-шерстная'],
    ['ovcy', 'Мериносовая', 'wool', 'Тонкая шерсть высокого качества'],
    // Козы
    ['kozy', 'Зааненская', 'dairy', 'Молочная порода, до 1000 л молока в год'],
    ['kozy', 'Альпийская', 'dairy', 'Молочная порода с хорошим качеством молока'],
    ['kozy', 'Нубийская', 'dairy', 'Высокая жирность молока'],
    // Лошади
    ['loshadi', 'Белорусская упряжная', 'other', 'Тяжелоупряжная рабочая порода'],
    ['loshadi', 'Орловский рысак', 'other', 'Спортивно-рабочая порода'],
    ['loshadi', 'Русский тяжеловоз', 'other', 'Тяжеловозная рабочая порода']
  ];
  for (const [speciesSlug, name, productivity, notes] of breedsSeed) {
    await connection.execute(
      'INSERT INTO animal_breeds (species_id, name, productivity_type, notes) VALUES (?, ?, ?, ?)',
      [speciesMap[speciesSlug], name, productivity, notes]
    );
  }

  const cropTypesSeed = [
    ['Озимая пшеница', 'ozimaya-pshenica', 'grain', '🌾', 'Основная зерновая культура Беларуси', 10],
    ['Яровая пшеница', 'yarovaya-pshenica', 'grain', '🌾', 'Яровая зерновая', 11],
    ['Озимая рожь', 'ozimaya-rozh', 'grain', '🌾', 'Хорошо подходит для бедных почв', 20],
    ['Ячмень яровой', 'yachmen-yarovoy', 'grain', '🌾', 'Зерновая, кормового и пивоваренного назначения', 30],
    ['Ячмень озимый', 'yachmen-ozimyy', 'grain', '🌾', 'Озимая зерновая', 31],
    ['Овёс', 'oves', 'grain', '🌾', 'Кормовая и пищевая зерновая', 40],
    ['Тритикале', 'tritikale', 'grain', '🌾', 'Гибрид пшеницы и ржи', 45],
    ['Гречиха', 'grechiha', 'grain', '🌾', 'Крупяная культура', 47],
    ['Кукуруза на зерно', 'kukuruza-zerno', 'grain', '🌽', 'Зерновая фуражная', 50],
    ['Кукуруза на силос', 'kukuruza-silos', 'fodder', '🌽', 'Силосная культура', 51],
    ['Картофель', 'kartofel', 'vegetable', '🥔', 'Основная техническая культура', 60],
    ['Сахарная свёкла', 'saharnaya-svekla', 'technical', '🥕', 'Сырьё для сахарной промышленности', 70],
    ['Рапс озимый', 'raps-ozimyy', 'technical', '🌻', 'Масличная культура', 80],
    ['Рапс яровой', 'raps-yarovoy', 'technical', '🌻', 'Масличная культура', 81],
    ['Лён-долгунец', 'len-dolgunec', 'technical', '🌿', 'Прядильная культура', 90],
    ['Подсолнечник', 'podsolnechnik', 'technical', '🌻', 'Масличная культура', 95],
    ['Клевер луговой', 'klever-lugovoy', 'fodder', '🌿', 'Бобовая кормовая', 100],
    ['Люцерна', 'lyucerna', 'fodder', '🌿', 'Кормовая бобовая', 101],
    ['Тимофеевка', 'timofeevka', 'fodder', '🌿', 'Кормовой злак', 102],
    ['Морковь столовая', 'morkov', 'vegetable', '🥕', 'Овощная культура', 110],
    ['Капуста белокочанная', 'kapusta', 'vegetable', '🥬', 'Овощная культура', 111],
    ['Свёкла столовая', 'svekla-stolovaya', 'vegetable', '🥕', 'Овощная культура', 112],
    ['Лук репчатый', 'luk-repchatyy', 'vegetable', '🧅', 'Овощная культура', 113],
    ['Яблоня', 'yablonya', 'fruit', '🍎', 'Плодовое дерево', 120]
  ];
  const cropTypeMap = {};
  for (const c of cropTypesSeed) {
    cropTypeMap[c[1]] = await insertAndId(connection, 'INSERT INTO crop_types (name, slug, category, icon, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)', c);
  }

  const varietiesSeed = [
    // Озимая пшеница
    ['ozimaya-pshenica', 'Скипетр', 'Раннеспелый, морозостойкий'],
    ['ozimaya-pshenica', 'Капылянка', 'Белорусский сорт, среднеспелый'],
    ['ozimaya-pshenica', 'Августина', 'Высокая урожайность, среднеспелый'],
    ['ozimaya-pshenica', 'Сюита', 'Среднеспелый, устойчив к полеганию'],
    ['ozimaya-pshenica', 'Узура', 'Устойчив к болезням'],
    ['ozimaya-pshenica', 'Канвеер', 'Среднепоздний, белорусский'],
    // Яровая пшеница
    ['yarovaya-pshenica', 'Дарья', 'Среднеспелый, белорусский'],
    ['yarovaya-pshenica', 'Тома', 'Раннеспелый'],
    ['yarovaya-pshenica', 'Иволга', 'Хлебопекарного направления'],
    // Рожь
    ['ozimaya-rozh', 'Зарница', 'Зимостойкий'],
    ['ozimaya-rozh', 'Гарант', 'Высокоурожайный'],
    ['ozimaya-rozh', 'Уна', 'Короткостебельный'],
    ['ozimaya-rozh', 'Пралеска', 'Белорусский гибрид'],
    // Ячмень
    ['yachmen-yarovoy', 'Бровар', 'Пивоваренный'],
    ['yachmen-yarovoy', 'Магутны', 'Кормовой'],
    ['yachmen-yarovoy', 'Якуб', 'Высокоурожайный'],
    ['yachmen-ozimyy', 'Буслик', 'Зимостойкий'],
    // Картофель
    ['kartofel', 'Бриз', 'Среднеранний, столовый'],
    ['kartofel', 'Скарб', 'Среднеспелый, лёжкий'],
    ['kartofel', 'Манифест', 'Среднеспелый, лёжкий'],
    ['kartofel', 'Гала', 'Раннеспелый'],
    ['kartofel', 'Лилея', 'Среднеранний, белорусский'],
    ['kartofel', 'Журавинка', 'Среднепоздний'],
    ['kartofel', 'Янка', 'Раннеспелый, белорусский'],
    ['kartofel', 'Уладар', 'Раннеспелый'],
    // Кукуруза
    ['kukuruza-zerno', 'Краснодарский 194 МВ', 'Раннеспелый гибрид'],
    ['kukuruza-zerno', 'Полесский 175 СВ', 'Среднеранний гибрид'],
    ['kukuruza-silos', 'Бемо 181 СВ', 'Силосный гибрид'],
    ['kukuruza-silos', 'НК Гитаго', 'Раннеспелый'],
    // Рапс
    ['raps-ozimyy', 'Зорный', 'Белорусский сорт'],
    ['raps-ozimyy', 'Лидер', 'Зимостойкий'],
    ['raps-yarovoy', 'Антей', 'Раннеспелый'],
    // Лён
    ['len-dolgunec', 'Сюрприз', 'Прядильный'],
    ['len-dolgunec', 'Лада', 'Раннеспелый'],
    // Сахарная свёкла
    ['saharnaya-svekla', 'Манеж', 'Урожайный гибрид'],
    ['saharnaya-svekla', 'Кассандра', 'Высокоурожайный'],
    // Овёс
    ['oves', 'Полонез', 'Высокоурожайный'],
    ['oves', 'Запавет', 'Раннеспелый']
  ];
  for (const [cropSlug, name, notes] of varietiesSeed) {
    await connection.execute(
      'INSERT INTO crop_varieties (crop_type_id, name, notes) VALUES (?, ?, ?)',
      [cropTypeMap[cropSlug], name, notes]
    );
  }

  const soilTypesSeed = [
    ['Дерново-подзолистая', 'Преобладающий тип почв в Беларуси, требует известкования'],
    ['Дерново-подзолистая суглинистая', 'Лучшие свойства среди подзолистых'],
    ['Дерново-подзолистая супесчаная', 'Лёгкая, быстро прогревается'],
    ['Дерново-подзолистая песчаная', 'Бедная, нуждается в органике'],
    ['Торфяно-болотная', 'Богата органикой, требует осушения'],
    ['Пойменная (аллювиальная)', 'Богатая, в долинах рек'],
    ['Дерново-карбонатная', 'Нейтральная или слабощелочная'],
    ['Дерново-глеевая', 'Переувлажнённая'],
    ['Чернозём', 'Самый плодородный тип'],
    ['Суглинок', 'Средне-тяжёлая по гранулометрии'],
    ['Супесь', 'Лёгкая, хорошо обрабатывается'],
    ['Песчаная', 'Лёгкая, низкое плодородие'],
    ['Глинистая', 'Тяжёлая, нуждается в рыхлении']
  ];
  for (const s of soilTypesSeed) await connection.execute('INSERT INTO soil_types (name, description) VALUES (?, ?)', s);

  // Sample product reviews
  await connection.execute('INSERT INTO product_reviews (product_id, user_id, rating, title, body) VALUES (?, ?, ?, ?, ?)', [productIds[0], farmerId, 5, 'Отличный комбикорм', 'Использую уже 3 месяца, удои стабильно держатся. Качество гранул отличное, без пыли.']);
  await connection.execute('INSERT INTO product_reviews (product_id, user_id, rating, title, body) VALUES (?, ?, ?, ?, ?)', [productIds[1], farmerId, 4, 'Хороший престартер', 'Телята переходят с молока легко. Чуть бы цену пониже.']);
  await connection.execute('INSERT INTO product_reviews (product_id, user_id, rating, title, body) VALUES (?, ?, ?, ?, ?)', [productIds[2], editorId, 5, 'Стандартное удобрение', 'Применяю как азотную подкормку весной. Никаких нареканий.']);

  const settings = [
    ['home_notice', 'Материалы носят справочный характер и не заменяют консультацию профильного специалиста.', 'general'],
    ['support_email', 'support@agrowiki.local', 'general'],
    ['supplier_registration_mode', 'application', 'general'],
    ['organization.organization_name', sellerRequisites.organization_name, 'organization'],
    ['organization.unp', sellerRequisites.unp, 'organization'],
    ['organization.legal_address', sellerRequisites.legal_address, 'organization'],
    ['organization.postal_address', sellerRequisites.postal_address, 'organization'],
    ['organization.bank_account', sellerRequisites.bank_account, 'organization'],
    ['organization.bank_name', sellerRequisites.bank_name, 'organization'],
    ['organization.bank_bic', sellerRequisites.bank_bic, 'organization'],
    ['organization.phone', sellerRequisites.phone, 'organization'],
    ['organization.email', sellerRequisites.email, 'organization'],
    ['organization.responsible_person', sellerRequisites.responsible_person, 'organization'],
    ['organization.basis', sellerRequisites.basis, 'organization']
  ];
  for (const setting of settings) await connection.execute('INSERT INTO site_settings (setting_key, setting_value, setting_group) VALUES (?, ?, ?)', setting);
  await connection.execute(
    `INSERT INTO supplier_applications
      (organization_type, company_name, unp, legal_address, postal_address, bank_account, bank_name, bank_bic, contact_name, contact_position, email, phone, product_categories, comment, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'farm',
      'ФХ «Учебная АгроПоставка»',
      '190000002',
      '223000, Минская область, учебный район, полевая ул., 7',
      '223000, Минская область, учебный район, полевая ул., 7',
      'BY00TEST00000000000000000002',
      'ОАО «Учебный Банк»',
      'TESTBY2X',
      'Мария Соколова',
      'Руководитель',
      'supply@example.local',
      '+375291112233',
      'Корма, семена',
      'Готовы поставлять товары для фермерских хозяйств.',
      'new'
    ]
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
