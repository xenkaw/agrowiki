const ROLES = Object.freeze({
  USER: 'user',
  AUTHOR: 'author',
  EDITOR: 'editor',
  MODERATOR: 'moderator',
  ADMIN: 'admin',
  SUPPLIER: 'supplier'
});

const ROLE_GROUPS = Object.freeze({
  wikiWrite: [ROLES.USER, ROLES.AUTHOR, ROLES.EDITOR, ROLES.MODERATOR, ROLES.ADMIN],
  editorial: [ROLES.EDITOR, ROLES.MODERATOR, ROLES.ADMIN],
  moderation: [ROLES.EDITOR, ROLES.MODERATOR, ROLES.ADMIN],
  administration: [ROLES.ADMIN],
  supplierArea: [ROLES.SUPPLIER, ROLES.ADMIN]
});

const PERMISSIONS = Object.freeze({
  READ_PUBLIC: 'read_public',
  COMMENT: 'comment',
  CREATE_ARTICLE: 'create_article',
  MODERATE_CONTENT: 'moderate_content',
  MANAGE_ADMIN: 'manage_admin',
  MANAGE_PRODUCTS: 'manage_products',
  MANAGE_SUPPLIER_PRODUCTS: 'manage_supplier_products'
});

module.exports = { ROLES, ROLE_GROUPS, PERMISSIONS };
