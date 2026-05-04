import type { APIRoute } from 'astro';
import db from '../../lib/db';
import { productSchema, productIdSchema, searchSchema } from '../../lib/schema';
import { safeError, validationError, notFound, badRequest, success } from '../../lib/errors';

export const GET: APIRoute = async ({ request, url }) => {
  try {
    const searchParam = url.searchParams.get('q');

    if (searchParam) {
      const parsed = searchSchema.safeParse(Object.fromEntries(url.searchParams));
      if (!parsed.success) {
        const errors = parsed.error.issues.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }));
        return validationError(errors);
      }

      const { q, category, page, limit } = parsed.data;
      const offset = (page - 1) * limit;

      let sql = 'SELECT * FROM products WHERE name LIKE ?';
      const params: string[] = [`%${q}%`];

      if (category) {
        sql += ' AND category = ?';
        params.push(category);
      }

      sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
      params.push(String(limit), String(offset));

      const countSql = 'SELECT COUNT(*) as total FROM products WHERE name LIKE ?';
      const countParams: string[] = [`%${q}%`];
      if (category) {
        countParams.push(category);
      }

      const products = db.prepare(sql).all(...params);
      const { total } = db.prepare(countSql).get(...countParams) as { total: number };

      return success({
        products,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        }
      });
    }

    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');

    const offset = (page - 1) * limit;
    const products = db.prepare(
      'SELECT * FROM products ORDER BY created_at DESC LIMIT ? OFFSET ?'
    ).all(limit, offset);

    const { total } = db.prepare('SELECT COUNT(*) as total FROM products').get() as { total: number };

    return success({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      }
    });
  } catch (error) {
    console.error('GET /api/products error:', error);
    return safeError();
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);

    if (!parsed.success) {
      const errors = parsed.error.issues.map(e => ({
        field: e.path.join('.'),
        message: e.message
      }));
      return validationError(errors);
    }

    const { name, description, price, category, image_url, stock } = parsed.data;

    const result = db.prepare(
      `INSERT INTO products (name, description, price, category, image_url, stock)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(name, description || '', price, category, image_url || '', stock);

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);

    return success(product, 201);
  } catch (error) {
    console.error('POST /api/products error:', error);
    return safeError();
  }
};

export const DELETE: APIRoute = async ({ url }) => {
  try {
    const id = url.searchParams.get('id');
    if (!id) return badRequest('Product ID is required');

    const parsed = productIdSchema.safeParse({ id });
    if (!parsed.success) {
      return badRequest('Invalid product ID');
    }

    const result = db.prepare('DELETE FROM products WHERE id = ?').run(parsed.data.id);

    if (result.changes === 0) {
      return notFound('Product');
    }

    return success({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/products error:', error);
    return safeError();
  }
};

export const PUT: APIRoute = async ({ request, url }) => {
  try {
    const id = url.searchParams.get('id');
    if (!id) return badRequest('Product ID is required');

    const parsedId = productIdSchema.safeParse({ id });
    if (!parsedId.success) {
      return badRequest('Invalid product ID');
    }

    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(parsedId.data.id);
    if (!existing) {
      return notFound('Product');
    }

    const body = await request.json();
    const parsed = productSchema.partial().safeParse(body);

    if (!parsed.success) {
      const errors = parsed.error.issues.map(e => ({
        field: e.path.join('.'),
        message: e.message
      }));
      return validationError(errors);
    }

    const updates = parsed.data;
    const fields = Object.keys(updates).filter(key => key !== 'id');

    if (fields.length === 0) {
      return badRequest('No fields to update');
    }

    const setClauses = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (updates as Record<string, unknown>)[f]);
    values.push(parsedId.data.id);

    db.prepare(
      `UPDATE products SET ${setClauses}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    ).run(...values);

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(parsedId.data.id);

    return success(product);
  } catch (error) {
    console.error('PUT /api/products error:', error);
    return safeError();
  }
};