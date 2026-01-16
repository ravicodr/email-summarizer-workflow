
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { db, testConnection } from './db/client.js';
import { emailSummaries } from './db/schema.js';
import { summarizeEmail, extractKeywords, batchSummarizeEmails } from './services/openai.js';
import { eq, sql } from 'drizzle-orm';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Initialize database tables
app.post('/api/init-db', async (req, res) => {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS email_summaries (
        id SERIAL PRIMARY KEY,
        sender VARCHAR(255) NOT NULL,
        subject VARCHAR(500) NOT NULL,
        body TEXT NOT NULL,
        summary TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        keywords TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);
    
    res.json({ success: true, message: 'Database initialized successfully' });
  } catch (error) {
    console.error('Database initialization error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Load and process mock emails
app.post('/api/process-emails', async (req, res) => {
  try {
    // Read mock emails
    const mockEmailsPath = join(__dirname, 'data', 'mock-emails.json');
    const mockEmails = JSON.parse(readFileSync(mockEmailsPath, 'utf-8'));
    
    console.log(`Processing ${mockEmails.length} emails...`);
    
    // Batch process with OpenAI
    const processedEmails = await batchSummarizeEmails(mockEmails);
    
    // Insert into database
    const inserted = [];
    for (const email of processedEmails) {
      if (email.success) {
        const result = await db.insert(emailSummaries).values({
          sender: email.sender,
          subject: email.subject,
          body: email.body,
          summary: email.summary,
          category: email.category,
          keywords: email.keywords || null,
        }).returning();
        
        inserted.push(result[0]);
      }
    }
    
    res.json({
      success: true,
      message: `Successfully processed ${inserted.length} emails`,
      processed: inserted.length,
      total: mockEmails.length,
    });
  } catch (error) {
    console.error('Process emails error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all summaries with optional category filter
app.get('/api/summaries', async (req, res) => {
  try {
    const { category } = req.query;
    
    let query;
    if (category && category !== 'All') {
      query = db.select().from(emailSummaries).where(eq(emailSummaries.category, category));
    } else {
      query = db.select().from(emailSummaries);
    }
    
    const results = await query;
    res.json(results);
  } catch (error) {
    console.error('Get summaries error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Export summaries as CSV (Bonus feature) - MUST BE BEFORE :id ROUTES
app.get('/api/summaries/export', async (req, res) => {
  try {
    const results = await db.select().from(emailSummaries);
    
    // Create CSV
    const headers = ['ID', 'Sender', 'Subject', 'Summary', 'Category', 'Keywords', 'Created At'];
    const rows = results.map(r => [
      r.id,
      r.sender,
      r.subject.replace(/,/g, ';'), // Replace commas to avoid CSV issues
      r.summary.replace(/,/g, ';'),
      r.category,
      r.keywords || '',
      r.createdAt.toISOString(),
    ]);
    
    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=email-summaries.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single summary by ID
app.get('/api/summaries/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.select()
      .from(emailSummaries)
      .where(eq(emailSummaries.id, parseInt(id)));
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Summary not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Re-summarize an email
app.post('/api/summaries/:id/re-summarize', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get existing email
    const existing = await db.select()
      .from(emailSummaries)
      .where(eq(emailSummaries.id, parseInt(id)));
    
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Email not found' });
    }
    
    const email = existing[0];
    
    // Re-summarize with OpenAI
    const { summary, category } = await summarizeEmail({
      sender: email.sender,
      subject: email.subject,
      body: email.body,
    });
    
    const keywords = await extractKeywords({
      subject: email.subject,
      body: email.body,
    });
    
    // Update in database
    const updated = await db.update(emailSummaries)
      .set({
        summary,
        category,
        keywords,
        updatedAt: new Date(),
      })
      .where(eq(emailSummaries.id, parseInt(id)))
      .returning();
    
    res.json({
      success: true,
      message: 'Email re-summarized successfully',
      data: updated[0],
    });
  } catch (error) {
    console.error('Re-summarize error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a summary
app.delete('/api/summaries/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const deleted = await db.delete(emailSummaries)
      .where(eq(emailSummaries.id, parseInt(id)))
      .returning();
    
    if (deleted.length === 0) {
      return res.status(404).json({ error: 'Summary not found' });
    }
    
    res.json({
      success: true,
      message: 'Summary deleted successfully',
    });
  } catch (error) {
    console.error('Delete summary error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get categories list
app.get('/api/categories', async (req, res) => {
  try {
    const results = await db.select({
      category: emailSummaries.category,
    })
    .from(emailSummaries)
    .groupBy(emailSummaries.category);
    
    const categories = ['All', ...results.map(r => r.category)];
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start server
async function startServer() {
  // Test database connection
  const dbConnected = await testConnection();
  
  if (!dbConnected) {
    console.error('Failed to connect to database. Please check your DATABASE_URL');
    process.exit(1);
  }
  
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📧 Email Summarizer API ready`);
    console.log(`\nAvailable endpoints:`);
    console.log(`  GET  /health - Health check`);
    console.log(`  POST /api/init-db - Initialize database`);
    console.log(`  POST /api/process-emails - Process mock emails`);
    console.log(`  GET  /api/summaries - Get all summaries`);
    console.log(`  GET  /api/summaries/:id - Get single summary`);
    console.log(`  POST /api/summaries/:id/re-summarize - Re-summarize email`);
    console.log(`  DELETE /api/summaries/:id - Delete summary`);
    console.log(`  GET  /api/summaries/export - Export as CSV`);
    console.log(`  GET  /api/categories - Get all categories`);
  });
}

startServer();