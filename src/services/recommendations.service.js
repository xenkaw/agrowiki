const { query, first } = require('../db');

async function generateAnimalRecommendations(farmId) {
  const animals = await query(`
    SELECT a.*,
      aw.weight_kg AS last_weight,
      aw.measured_at AS weight_date,
      ae_vac.event_date AS last_vaccination,
      ap.value AS last_productivity, ap.metric AS productivity_metric, ap.measured_at AS productivity_date,
      DATEDIFF(CURDATE(), a.birth_date) AS age_days
    FROM animals a
    LEFT JOIN animal_weights aw ON aw.id = (SELECT id FROM animal_weights WHERE animal_id = a.id ORDER BY measured_at DESC LIMIT 1)
    LEFT JOIN animal_events ae_vac ON ae_vac.id = (SELECT id FROM animal_events WHERE animal_id = a.id AND event_type = 'vaccination' ORDER BY event_date DESC LIMIT 1)
    LEFT JOIN animal_productivity ap ON ap.id = (SELECT id FROM animal_productivity WHERE animal_id = a.id ORDER BY measured_at DESC LIMIT 1)
    WHERE a.farm_id = ?
  `, [farmId]);

  const feedRef = await first("SELECT id, title FROM reference_sources WHERE source_type IN ('scientific_article','book','methodical') LIMIT 1");
  const recs = [];

  for (const animal of animals) {
    const weightAgeDays = animal.weight_date ? Math.floor((Date.now() - new Date(animal.weight_date)) / 86400000) : 999;
    const vacAgeDays = animal.last_vaccination ? Math.floor((Date.now() - new Date(animal.last_vaccination)) / 86400000) : 999;
    const name = `${animal.name} (${animal.identifier})`;

    if (weightAgeDays > 30) {
      recs.push({
        target_type: 'animal', target_id: animal.id, priority: 'medium',
        title: `Взвешивание: ${name}`,
        reason: `Последнее взвешивание было ${weightAgeDays > 900 ? 'не зафиксировано' : `${weightAgeDays} дней назад`}. Регулярный контроль массы необходим для оценки продуктивности.`,
        action_text: 'Взвесьте животное и внесите результат в карточку.',
        source_note: feedRef ? `Методика: ${feedRef.title}` : 'ГОСТ/ТКП по учёту животных'
      });
    }

    if (vacAgeDays > 180 && animal.status !== 'sold') {
      recs.push({
        target_type: 'animal', target_id: animal.id, priority: 'high',
        title: `Вакцинация: ${name}`,
        reason: `Последняя вакцинация ${vacAgeDays > 900 ? 'не зафиксирована' : `была ${vacAgeDays} дней назад`}. Периодичность — не реже 1 раза в 6 месяцев для большинства видов.`,
        action_text: 'Проведите плановую вакцинацию согласно ветеринарному регламенту РБ.',
        source_note: 'Ветеринарные правила РБ (постановления Министерства сельского хозяйства)'
      });
    }

    const isCow = /корова|кРС|бык/i.test(animal.species);
    if (isCow && animal.status === 'lactation' && animal.last_productivity === null) {
      recs.push({
        target_type: 'animal', target_id: animal.id, priority: 'medium',
        title: `Записать суточный удой: ${name}`,
        reason: 'Нет данных о суточном удое. Мониторинг молочной продуктивности позволяет своевременно выявить спад и скорректировать рацион.',
        action_text: 'Внесите суточный удой в раздел «Продуктивность» карточки животного.',
        source_note: 'NRC. Nutrient Requirements of Dairy Cattle, 2021 (NCBI Bookshelf)'
      });
    }

    if (!animal.last_weight && animal.status !== 'sold') {
      recs.push({
        target_type: 'animal', target_id: animal.id, priority: 'low',
        title: `Начальное взвешивание: ${name}`,
        reason: 'Для животного не зафиксирована начальная масса тела. Это затрудняет расчёт кормовых норм.',
        action_text: 'Взвесьте животное при первой возможности и внесите результат.',
        source_note: feedRef ? feedRef.title : 'Нормативы кормления по виду'
      });
    }
  }

  return recs;
}

async function generateFieldRecommendations(farmId) {
  const fields = await query(`
    SELECT f.*,
      cc.id AS cycle_id, cc.crop, cc.variety, cc.phase, cc.season_year,
      fo_last.operation_type AS last_op_type, fo_last.operation_date AS last_op_date,
      fi_last.input_type AS last_input_type, fi_last.applied_at AS last_input_date,
      h.actual_value AS last_harvest
    FROM fields f
    LEFT JOIN crop_cycles cc ON cc.id = (SELECT id FROM crop_cycles WHERE field_id = f.id ORDER BY season_year DESC LIMIT 1)
    LEFT JOIN field_operations fo_last ON fo_last.id = (SELECT id FROM field_operations WHERE field_id = f.id ORDER BY operation_date DESC LIMIT 1)
    LEFT JOIN field_inputs fi_last ON fi_last.id = (SELECT id FROM field_inputs WHERE field_id = f.id ORDER BY applied_at DESC LIMIT 1)
    LEFT JOIN harvests h ON h.id = (SELECT id FROM harvests WHERE field_id = f.id ORDER BY harvested_at DESC LIMIT 1)
    WHERE f.farm_id = ?
  `, [farmId]);

  const recs = [];

  for (const field of fields) {
    const opAgeDays = field.last_op_date ? Math.floor((Date.now() - new Date(field.last_op_date)) / 86400000) : 999;
    const inputAgeDays = field.last_input_date ? Math.floor((Date.now() - new Date(field.last_input_date)) / 86400000) : 999;
    const fname = field.name;

    if (!field.crop) {
      recs.push({
        target_type: 'field', target_id: field.id, priority: 'low',
        title: `Указать культуру: поле ${fname}`,
        reason: 'Для поля не указана текущая культура. Без этого невозможно формировать рекомендации по уходу.',
        action_text: 'Откройте карточку поля и добавьте текущий цикл возделывания.',
        source_note: 'Учёт земельных участков — базовое требование агрономического учёта'
      });
      continue;
    }

    if (opAgeDays > 21 && field.phase !== 'harvested') {
      recs.push({
        target_type: 'field', target_id: field.id, priority: 'medium',
        title: `Нет записей об операциях: поле ${fname} (${field.crop})`,
        reason: `Последняя операция ${opAgeDays > 900 ? 'не зафиксирована' : `была ${opAgeDays} дней назад`}. Регулярный учёт полевых работ необходим для контроля севооборота.`,
        action_text: 'Добавьте запись о последнем проведённом виде работ (посев, обработка, подкормка и т.д.).',
        source_note: 'Система учёта полевых работ — ГОСТ Р 53398 / практика агрономического учёта'
      });
    }

    const isGrain = /пшениц|ячмен|рожь|тритикале|кукуруз/i.test(field.crop);
    const isPotato = /картофел/i.test(field.crop);
    if ((isGrain || isPotato) && inputAgeDays > 40 && field.phase === 'growing') {
      recs.push({
        target_type: 'field', target_id: field.id, priority: 'high',
        title: `Подкормка: ${field.crop} на поле ${fname}`,
        reason: `Последнее внесение удобрений ${inputAgeDays > 900 ? 'не зафиксировано' : `было ${inputAgeDays} дней назад`}. В фазу активного роста культура требует подкормки.`,
        action_text: `Внесите азотное удобрение согласно рекомендуемым нормам для ${field.crop}. Зафиксируйте вид, количество и дату.`,
        source_note: 'Нормы внесения удобрений: ТНПА РБ / методические рекомендации БелНИИЗ'
      });
    }

    if (!field.last_harvest && field.season_year && field.season_year < new Date().getFullYear()) {
      recs.push({
        target_type: 'field', target_id: field.id, priority: 'low',
        title: `Зафиксировать урожайность: поле ${fname}`,
        reason: `Для культуры ${field.crop || 'на поле'} за ${field.season_year} год не внесены данные об урожайности. Это необходимо для анализа продуктивности севооборота.`,
        action_text: 'Добавьте запись об урожайности в карточке поля.',
        source_note: 'Учёт урожайности — обязательный элемент агрономического дневника'
      });
    }
  }

  return recs;
}

async function refreshRecommendations(farmId) {
  const newRecs = [
    ...(await generateAnimalRecommendations(farmId)),
    ...(await generateFieldRecommendations(farmId))
  ];

  const existing = await query("SELECT title FROM recommendations WHERE farm_id = ? AND status = 'open'", [farmId]);
  const existingTitles = new Set(existing.map((r) => r.title));

  for (const rec of newRecs) {
    if (!existingTitles.has(rec.title)) {
      await query(
        'INSERT INTO recommendations (farm_id, target_type, target_id, priority, title, reason, action_text, source_note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [farmId, rec.target_type, rec.target_id || null, rec.priority, rec.title, rec.reason, rec.action_text, rec.source_note || null]
      );
    }
  }
}

module.exports = { refreshRecommendations };
