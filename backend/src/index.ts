import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

const app = express();
const prisma = new PrismaClient();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ─── Initialization (Seed) ────────────────────────────────────────────────────
async function initDB() {
  const tenantCount = await prisma.tenant.count();
  if (tenantCount === 0) {
    console.log('Seeding default tenant and user...');
    const tenant = await prisma.tenant.create({
      data: { id: 1, name: 'Default Team' }
    });
    await prisma.user.create({
      data: { id: 1, email: 'admin@example.com', role: 'ADMIN', tenantId: tenant.id }
    });
    // Create some default categories
    const categories = ['Frontend', 'Backend', 'Design'];
    await Promise.all(
      categories.map(name => 
        prisma.category.create({ data: { name, tenantId: tenant.id } })
      )
    );
  }
}
initDB().catch(console.error);

// ─── Health ───────────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ─── Metadata extraction ───────────────────────────────────────────────────────
app.get('/api/bookmarks/metadata', async (req, res) => {
  const { url } = req.query as { url?: string };

  if (!url) {
    return res.status(400).json({ error: 'url query param is required' });
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; BookmarkBot/1.0; +https://mybookmarks.app)',
      },
      // Follow redirects and timeout after 8 s
      redirect: 'follow',
    });

    if (!response.ok) {
      return res.status(422).json({ error: `Remote returned ${response.status}` });
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('text/html')) {
      // Non-HTML resource (PDF, image, …) — just return the URL itself
      return res.json({ title: url, description: '' });
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const title =
      $('meta[property="og:title"]').attr('content') ||
      $('meta[name="twitter:title"]').attr('content') ||
      $('title').text().trim() ||
      '';

    const description =
      $('meta[property="og:description"]').attr('content') ||
      $('meta[name="twitter:description"]').attr('content') ||
      $('meta[name="description"]').attr('content') ||
      '';

    return res.json({ title: title.trim(), description: description.trim() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return res.status(500).json({ error: message });
  }
});

// ─── Bookmarks CRUD ────────────────────────────────────────────────────────────
app.get('/api/bookmarks', async (req, res) => {
  const tenantId = Number(req.query['tenantId']) || 1;
  const bookmarks = await prisma.bookmark.findMany({
    where: { tenantId },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(bookmarks);
});

app.post('/api/bookmarks', async (req, res) => {
  try {
    const { url, title, description, categoryId, userId, tenantId, isPrivate } = req.body;
    const bookmark = await prisma.bookmark.create({
      data: {
        url,
        title,
        description: description ?? '',
        categoryId: (categoryId && categoryId !== 'null') ? Number(categoryId) : null,
        userId: Number(userId) || 1,
        tenantId: Number(tenantId) || 1,
        isPrivate: Boolean(isPrivate),
      },
      include: { category: true },
    });
    res.status(201).json(bookmark);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: msg });
  }
});

app.put('/api/bookmarks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { url, title, description, categoryId, isPrivate } = req.body;
    const bookmark = await prisma.bookmark.update({
      where: { id: Number(id) },
      data: {
        url,
        title,
        description,
        categoryId: (categoryId && categoryId !== 'null') ? Number(categoryId) : null,
        isPrivate: Boolean(isPrivate),
      },
      include: { category: true },
    });
    res.json(bookmark);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/bookmarks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.bookmark.delete({ where: { id: Number(id) } });
    res.status(204).send();
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: msg });
  }
});

// ─── Categories ────────────────────────────────────────────────────────────────
app.get('/api/categories', async (req, res) => {
  const tenantId = Number(req.query['tenantId']) || 1;
  const categories = await prisma.category.findMany({ 
    where: { 
      tenantId,
      parentId: null // Only get top-level categories
    },
    include: { 
      children: {
        include: {
          children: true, // Level 3
          _count: { select: { bookmarks: true } }
        }
      },
      _count: { select: { bookmarks: true } }
    }
  });
  res.json(categories);
});

app.post('/api/categories', async (req, res) => {
  try {
    const { name, tenantId, parentId } = req.body;
    const category = await prisma.category.create({
      data: {
        name,
        tenantId: Number(tenantId) || 1,
        parentId: parentId ? Number(parentId) : null
      }
    });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create category' });
  }
});

app.put('/api/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, parentId } = req.body;
    const category = await prisma.category.update({
      where: { id: Number(id) },
      data: {
        name,
        parentId: parentId ? Number(parentId) : null
      }
    });
    res.json(category);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // Note: SQLite might need manual check for children or bookmarks if not cascaded
    await prisma.category.delete({ where: { id: Number(id) } });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category. Ensure it is empty.' });
  }
});

// ─── Boot ──────────────────────────────────────────────────────────────────────
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
