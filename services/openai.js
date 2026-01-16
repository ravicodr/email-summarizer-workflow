import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not defined in environment variables');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Summarize and categorize an email using OpenAI
 * @param {Object} email - Email object with sender, subject, and body
 * @returns {Promise<Object>} - Object with summary and category
 */
export async function summarizeEmail(email) {
  try {
    const prompt = `You are an email assistant. Analyze the following email and provide:
1. A concise 2-3 sentence summary
2. A category (choose one: Meeting, Invoice, Support Request, Newsletter, Personal, Work Update, or Other)

Email Details:
From: ${email.sender}
Subject: ${email.subject}
Body: ${email.body}

Respond in JSON format:
{
  "summary": "your summary here",
  "category": "category here"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful email assistant that summarizes and categorizes emails accurately and concisely.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 200,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content);
    
    return {
      summary: result.summary || 'Summary not available',
      category: result.category || 'Other',
    };
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    throw new Error(`Failed to summarize email: ${error.message}`);
  }
}

/**
 * Extract keywords from email content using OpenAI (Bonus feature)
 * @param {Object} email - Email object with subject and body
 * @returns {Promise<string>} - Comma-separated keywords
 */
export async function extractKeywords(email) {
  try {
    const prompt = `Extract 3-5 important keywords from this email:

Subject: ${email.subject}
Body: ${email.body}

Respond with only comma-separated keywords, no explanation.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You extract relevant keywords from text.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.5,
      max_tokens: 50,
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error('Keyword extraction error:', error.message);
    return '';
  }
}

/**
 * Batch process multiple emails
 * @param {Array} emails - Array of email objects
 * @returns {Promise<Array>} - Array of results with summaries
 */
export async function batchSummarizeEmails(emails) {
  const results = [];
  
  for (const email of emails) {
    try {
      const { summary, category } = await summarizeEmail(email);
      const keywords = await extractKeywords(email);
      
      results.push({
        ...email,
        summary,
        category,
        keywords,
        success: true,
      });
      
      // Small delay to avoid rate limits
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      results.push({
        ...email,
        summary: 'Failed to summarize',
        category: 'Error',
        keywords: '',
        success: false,
        error: error.message,
      });
    }
  }
  
  return results;
}
