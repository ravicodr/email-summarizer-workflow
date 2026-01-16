import React from 'react';
import { EmailSummary } from '../types';
import './EmailCard.css';

interface EmailCardProps {
  email: EmailSummary;
  onReSummarize: (id: number) => void;
  onDelete: (id: number) => void;
  isLoading?: boolean;
}

const EmailCard: React.FC<EmailCardProps> = ({ 
  email, 
  onReSummarize, 
  onDelete,
  isLoading = false 
}) => {
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Meeting': '#4CAF50',
      'Invoice': '#FF9800',
      'Support Request': '#2196F3',
      'Newsletter': '#9C27B0',
      'Personal': '#E91E63',
      'Work Update': '#00BCD4',
      'Other': '#757575',
    };
    return colors[category] || colors['Other'];
  };

  return (
    <div className="email-card">
      <div className="email-card-header">
        <div className="email-meta">
          <span className="email-sender">{email.sender}</span>
          <span 
            className="email-category"
            style={{ backgroundColor: getCategoryColor(email.category) }}
          >
            {email.category}
          </span>
        </div>
        <div className="email-actions">
          <button
            onClick={() => onReSummarize(email.id)}
            disabled={isLoading}
            className="btn btn-secondary"
            title="Re-summarize this email"
          >
            🔄 Re-summarize
          </button>
          <button
            onClick={() => onDelete(email.id)}
            disabled={isLoading}
            className="btn btn-danger"
            title="Delete this email"
          >
            🗑️ Delete
          </button>
        </div>
      </div>

      <div className="email-card-body">
        <h3 className="email-subject">{email.subject}</h3>
        <div className="email-summary">
          <strong>Summary:</strong> {email.summary}
        </div>
        
        {email.keywords && (
          <div className="email-keywords">
            <strong>Keywords:</strong>
            <div className="keywords-list">
              {email.keywords.split(',').map((keyword, idx) => (
                <span key={idx} className="keyword-tag">
                  {keyword.trim()}
                </span>
              ))}
            </div>
          </div>
        )}

        <details className="email-details">
          <summary>View Full Email</summary>
          <div className="email-body">
            {email.body}
          </div>
        </details>
      </div>

      <div className="email-card-footer">
        <span className="email-date">
          Created: {new Date(email.createdAt).toLocaleString()}
        </span>
      </div>
    </div>
  );
};

export default EmailCard;
