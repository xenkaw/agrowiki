function navClass(currentPage, pages) {
  const list = Array.isArray(pages) ? pages : [pages];
  return list.includes(currentPage) ? 'active' : '';
}

function statusClass(status) {
  return {
    published: 'success', draft: 'warning', archived: 'default',
    voting: 'warning', accepted: 'success', side: 'info', rejected: 'default', hidden: 'danger',
    new: 'warning', reviewing: 'info', closed: 'success', approved: 'success', visible: 'success',
    open: 'warning', changed: 'info', template: 'success', pending: 'warning',
    confirmed: 'info', packed: 'warning', delivered: 'success', cancelled: 'danger',
    active: 'success', paused: 'warning', blocked: 'danger',
    lactation: 'success', dry: 'warning', sick: 'danger', calf: 'info', replacement: 'info', fattening: 'default', sold: 'default',
    high: 'warning', medium: 'info', low: 'success'
  }[status] || 'outline';
}

function statusText(status) {
  return {
    draft: 'Черновик', published: 'Опубликовано', archived: 'Архив', pending: 'На проверке',
    voting: 'На голосовании', accepted: 'Принято', side: 'Рядом со статьей', rejected: 'Отклонено', hidden: 'Скрыто',
    new: 'Новая', reviewing: 'На проверке', closed: 'Закрыта', approved: 'Одобрена',
    open: 'Открыта', changed: 'Изменена', template: 'Шаблон',
    confirmed: 'Подтвержден', packed: 'Собирается', delivered: 'Доставлен', cancelled: 'Отменен',
    lactation: 'Лактация', dry: 'Сухостой', sick: 'Болеет', calf: 'Теленок', replacement: 'Ремонт', fattening: 'Откорм', sold: 'Выбыло',
    high: 'Высокий приоритет', medium: 'Средний приоритет', low: 'Низкий приоритет',
    support: 'Поддержать', against: 'Против', clarify: 'Нужно уточнить', add: 'Добавить', replace: 'Заменить',
    livestock: 'Животноводство', crops: 'Растениеводство',
    animal: 'Животное', field: 'Поле', shop: 'Магазин', farm: 'Фермерское хозяйство',
    mixed: 'Смешанное хозяйство',
    ip: 'ИП', ooo: 'ООО', active: 'Активен', paused: 'Приостановлен', blocked: 'Заблокирован',
    tnpa_rb: 'ТНПА РБ', scientific_article: 'Научная статья', book: 'Учебник/монография', methodical: 'Методические рекомендации', web: 'Веб-источник',
    vaccination: 'Вакцинация', treatment: 'Обработка', inspection: 'Осмотр', calving: 'Отел', insemination: 'Осеменение', disease: 'Болезнь', weight_gain: 'Привес', milk: 'Удой', disposal: 'Выбытие', other: 'Другое',
    milk_l: 'Молоко', egg_count: 'Яйцо', gain_kg: 'Привес',
    sowing: 'Посев', fertilizing: 'Подкормка', watering: 'Полив', harvesting: 'Уборка',
    spam: 'Спам', danger: 'Опасный совет', unreliable: 'Недостоверность', copyright: 'Авторское право',
    fertilizer: 'Удобрение', plant_protection: 'СЗР', seed: 'Семена', water: 'Полив',
    analysis: 'Анализ', vet_certificate: 'Вет. справка', photo: 'Фото', contract: 'Договор',
    visible: 'Виден',
    roughage: 'Грубый корм', concentrate: 'Концентрат', mineral: 'Минеральная добавка', premix: 'Премикс', silage: 'Силос/сенаж',
    tnpa: 'ТНПА', source: 'Источник'
  }[status] || status || '—';
}

function dateRu(value) {
  if (!value) return '—';
  const date = new Date(value);
  return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function money(value) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'BYN', maximumFractionDigits: 2 }).format(Number(value || 0));
}

function excerpt(value, max = 160) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function lineBreaks(value) {
  return String(value || '').split(/\r?\n/).filter(Boolean);
}

// Allowed Quill-output HTML tags/attributes for safe rendering
const sanitizeHtml = require('sanitize-html');
const SAFE_HTML_OPTIONS = {
  allowedTags: [
    'h1','h2','h3','h4','h5','h6','p','br','strong','b','em','i','u','s',
    'ul','ol','li','blockquote','pre','code','a','img','figure','figcaption',
    'table','thead','tbody','tr','th','td','hr','sub','sup','span','div',
    'iframe'
  ],
  allowedAttributes: {
    'a': ['href','target','rel'],
    'img': ['src','alt','width','height','style'],
    'iframe': ['src','width','height','frameborder','allowfullscreen','allow','title'],
    'td': ['colspan','rowspan'],
    'th': ['colspan','rowspan'],
    '*': ['class','style']
  },
  allowedIframeHostnames: ['www.youtube.com','youtube.com','player.vimeo.com','vimeo.com'],
  allowedStyles: {
    '*': {
      'text-align': [/^(left|right|center|justify)$/],
      'color': [/^#[0-9a-f]{3,6}$/i, /^rgb\(/],
      'background-color': [/^#[0-9a-f]{3,6}$/i, /^rgb\(/],
    }
  }
};

function safeHtml(value) {
  if (!value) return '';
  return sanitizeHtml(String(value), SAFE_HTML_OPTIONS);
}

module.exports = { navClass, statusClass, statusText, dateRu, money, excerpt, lineBreaks, safeHtml };
