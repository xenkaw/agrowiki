module.exports = {
  public: [
    { label: 'Главная', href: '/', page: 'home' },
    { label: 'Вики', href: '/wiki', page: 'wiki' },
    { label: 'Дэшборд', href: '/dashboard', page: 'dashboard' },
    { label: 'Магазин', href: '/store', page: 'store' },
    { label: 'Поставщикам', href: '/suppliers/apply', page: 'suppliers' }
  ],
  dashboard: [
    { label: 'Обзор', href: '/dashboard', page: 'dashboard' },
    { label: 'Животные', href: '/animals', page: 'animals' },
    { label: 'Поля', href: '/fields', page: 'fields' },
    { label: 'Подбор материалов', href: '/recommendations', page: 'recommendations' },
    { label: 'Заказы', href: '/orders', page: 'orders' }
  ],
  admin: [
    { label: 'Обзор', href: '/admin', page: 'admin' },
    { label: 'Материалы', href: '/admin/articles', page: 'admin-articles' },
    { label: 'Разделы Wiki', href: '/admin/categories', page: 'admin-categories' },
    { label: 'Источники', href: '/admin/sources', page: 'admin-sources' },
    { label: 'Пользователи', href: '/admin/users', page: 'admin-users' },
    { label: 'Поставщики', href: '/admin/suppliers', page: 'admin-suppliers' },
    { label: 'Товары', href: '/admin/products', page: 'admin-products' },
    { label: 'Заказы', href: '/admin/orders', page: 'admin-orders' },
    { label: 'Жалобы', href: '/admin/reports', page: 'admin-reports' },
    { label: 'Журнал модерации', href: '/admin/moderation-log', page: 'admin-moderation-log' },
    { label: 'Журнал', href: '/admin/audit', page: 'admin-audit' }
  ]
};
