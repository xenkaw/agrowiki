const { query } = require('../db');

const SITE_REQUISITE_FIELDS = [
  ['organization_name', 'Название организации'],
  ['unp', 'УНП'],
  ['legal_address', 'Юридический адрес'],
  ['postal_address', 'Почтовый адрес'],
  ['bank_account', 'Расчетный счет / IBAN'],
  ['bank_name', 'Банк'],
  ['bank_bic', 'БИК банка'],
  ['phone', 'Телефон'],
  ['email', 'Email'],
  ['responsible_person', 'Ответственное лицо'],
  ['basis', 'Основание / комментарий']
];

function siteSettingKey(field) {
  return `organization.${field}`;
}

async function getSiteRequisites() {
  const rows = await query(
    `SELECT setting_key, setting_value
     FROM site_settings
     WHERE setting_key IN (${SITE_REQUISITE_FIELDS.map(() => '?').join(',')})`,
    SITE_REQUISITE_FIELDS.map(([field]) => siteSettingKey(field))
  );
  const values = Object.fromEntries(rows.map((row) => [row.setting_key, row.setting_value || '']));
  return Object.fromEntries(SITE_REQUISITE_FIELDS.map(([field, label]) => [field, {
    label,
    value: values[siteSettingKey(field)] || ''
  }]));
}

function flatSiteRequisites(requisites) {
  return Object.fromEntries(Object.entries(requisites || {}).map(([key, item]) => [key, item?.value || '']));
}

async function saveSiteRequisites(data) {
  for (const [field] of SITE_REQUISITE_FIELDS) {
    await query(
      `INSERT INTO site_settings (setting_key, setting_value, setting_group)
       VALUES (?, ?, 'organization')
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), setting_group = VALUES(setting_group)`,
      [siteSettingKey(field), String(data[field] || '').trim()]
    );
  }
}

module.exports = { SITE_REQUISITE_FIELDS, getSiteRequisites, flatSiteRequisites, saveSiteRequisites };
