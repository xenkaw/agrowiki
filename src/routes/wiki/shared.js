const { z } = require('zod');

const articleSchema = z.object({
  title: z.string().min(5).max(220),
  summary: z.string().min(20),
  content: z.string().min(80),
  category_id: z.coerce.number().int().positive(),
  source_title: z.string().max(255).optional().nullable(),
  source_type: z.string().optional().nullable(),
  official_url: z.union([z.string().url().max(500), z.literal('')]).optional().nullable().transform((v) => (v === '' ? null : v) || null),
  image_url: z.string().max(500).optional().nullable(),
  remove_image: z.string().optional().nullable()
});

const suggestionSchema = z.object({
  type: z.enum(['add', 'replace', 'clarify']),
  fragment: z.string().max(4000).optional().nullable(),
  proposed_text: z.string().min(10),
  justification: z.string().min(10),
  source_title: z.string().max(255).optional().nullable(),
  source_url: z.union([z.string().url().max(500), z.literal('')]).optional().nullable().transform((v) => (v === '' ? null : v) || null)
});

function canEditArticle(user, article) {
  return user && (user.roles.includes('admin') || user.roles.includes('editor') || Number(article.author_id) === Number(user.id));
}

module.exports = { articleSchema, suggestionSchema, canEditArticle };
