import React, { useState, useEffect } from 'react';
import { emailApi } from './api';
import { EmailSummary } from './types';
import EmailCard from './components/EmailCard';
import './App.css';

const App: React.FC = () => {
  const [emails, setEmails] = useState<EmailSummary[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState<boolean>(false);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [loadingIds, setLoadingIds] = useState<Set<number>>(new Set());

  // Load emails and categories
  const loadData = async (category?: string) => {
    try {
      setLoading(true);
      setError('');
      const [emailsData, categoriesData] = await Promise.all([
        emailApi.getSummaries(category),
        emailApi.getCategories(),
      ]);
      setEmails(emailsData);
      setCategories(categoriesData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Initialize on mount
  useEffect(() => {
    loadData();
  }, []);

  // Handle category filter
  const handleCategoryChange = async (category: string) => {
    setSelectedCategory(category);
    await loadData(category);
  };

  // Initialize database
  const handleInitDatabase = async () => {
    try {
      setProcessing(true);
      setError('');
      setSuccess('');
      await emailApi.initDatabase();
      setSuccess('Database initialized successfully!');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to initialize database');
    } finally {
      setProcessing(false);
    }
  };

  // Process emails
  const handleProcessEmails = async () => {
    try {
      setProcessing(true);
      setError('');
      setSuccess('');
      const result = await emailApi.processEmails();
      setSuccess(result.message);
      await loadData(selectedCategory);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to process emails');
    } finally {
      setProcessing(false);
    }
  };

  // Re-summarize email
  const handleReSummarize = async (id: number) => {
    try {
      setLoadingIds(prev => new Set(prev).add(id));
      setError('');
      setSuccess('');
      await emailApi.reSummarize(id);
      setSuccess('Email re-summarized successfully!');
      await loadData(selectedCategory);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to re-summarize email');
    } finally {
      setLoadingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  // Delete email
  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this email?')) {
      return;
    }

    try {
      setLoadingIds(prev => new Set(prev).add(id));
      setError('');
      setSuccess('');
      await emailApi.deleteSummary(id);
      setSuccess('Email deleted successfully!');
      await loadData(selectedCategory);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete email');
    } finally {
      setLoadingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  // Export to CSV
  const handleExport = () => {
    emailApi.exportCsv();
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <h1>📧 Email Summarizer Dashboard</h1>
          <p>AI-powered email summarization with OpenAI</p>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          {/* Action buttons */}
          <div className="action-bar">
            <div className="action-group">
              <button
                onClick={handleInitDatabase}
                disabled={processing}
                className="btn btn-primary"
              >
                Initialize Database
              </button>
              <button
                onClick={handleProcessEmails}
                disabled={processing}
                className="btn btn-primary"
              >
                {processing ? 'Processing...' : 'Process Mock Emails'}
              </button>
              <button
                onClick={handleExport}
                disabled={emails.length === 0}
                className="btn btn-secondary"
              >
                📥 Export CSV
              </button>
            </div>

            <div className="filter-group">
              <label htmlFor="category-filter">Filter by category:</label>
              <select
                id="category-filter"
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                disabled={loading}
                className="category-select"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status messages */}
          {error && (
            <div className="alert alert-error">
              ❌ {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              ✅ {success}
            </div>
          )}

          {/* Stats */}
          <div className="stats-bar">
            <div className="stat">
              <span className="stat-value">{emails.length}</span>
              <span className="stat-label">Total Emails</span>
            </div>
            <div className="stat">
              <span className="stat-value">{categories.length - 1}</span>
              <span className="stat-label">Categories</span>
            </div>
          </div>

          {/* Email list */}
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading emails...</p>
            </div>
          ) : emails.length === 0 ? (
            <div className="empty-state">
              <h2>No emails found</h2>
              <p>Click "Process Mock Emails" to get started</p>
            </div>
          ) : (
            <div className="email-list">
              {emails.map((email) => (
                <EmailCard
                  key={email.id}
                  email={email}
                  onReSummarize={handleReSummarize}
                  onDelete={handleDelete}
                  isLoading={loadingIds.has(email.id)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>Built with React, TypeScript, Node.js, Drizzle ORM, and OpenAI</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
