# 📧 AI Email Summarizer Workflow

An intelligent email summarization tool powered by OpenAI GPT, built with React, TypeScript, Node.js, Express, Drizzle ORM, and Neon PostgreSQL.

## 🎯 Overview

This application automatically processes emails, generates concise summaries, categorizes them intelligently, and extracts keywords using OpenAI's API. It features a modern React dashboard for viewing and managing email summaries with filtering, re-summarization, and export capabilities.

## ✨ Features

### Core Features
- ✅ **Automated Email Processing** - Load and process mock emails in batch
- ✅ **AI Summarization** - Generate 2-3 sentence summaries using OpenAI GPT-3.5
- ✅ **Smart Categorization** - Automatically categorize emails (Meeting, Invoice, Support Request, etc.)
- ✅ **Keyword Extraction** - Extract relevant keywords from email content (Bonus feature)
- ✅ **Database Persistence** - Store summaries in Neon PostgreSQL via Drizzle ORM
- ✅ **Interactive Dashboard** - React + TypeScript UI with filtering and actions
- ✅ **Category Filtering** - Filter emails by category
- ✅ **Re-summarize** - Regenerate summaries for individual emails
- ✅ **Delete Operations** - Remove unwanted email summaries
- ✅ **CSV Export** - Download all summaries as CSV (Bonus feature)

### Technical Highlights
- RESTful API design with Express
- Type-safe frontend with TypeScript
- Modern React hooks and functional components
- Proper error handling and loading states
- Responsive design with custom CSS
- Modular code architecture

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express
- **Database**: Neon PostgreSQL (serverless)
- **ORM**: Drizzle ORM
- **AI**: OpenAI API (GPT-3.5-turbo)

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Styling**: Custom CSS

## 📋 Prerequisites

- Node.js 18+ installed
- Neon PostgreSQL account (free tier works)
- OpenAI API key
- Replit account (for deployment)

## 🚀 Setup Instructions

### 1. Clone or Download the Project

```bash
# If using Git
git clone <your-repo-url>
cd email-summarizer-workflow

# Or download and extract the ZIP file
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
cd ..
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL=your_neon_database_url_here

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Server Configuration
PORT=3000
NODE_ENV=development
```

**Important**: Replace the placeholder values with your actual credentials:
- Get Neon DB URL from: https://console.neon.tech/
- Get OpenAI API key from: https://platform.openai.com/api-keys

### 5. Initialize the Database

The application includes an endpoint to create the database table:

```bash
# Start the server first
npm start

# Then in another terminal or use Postman/curl
curl -X POST http://localhost:3000/api/init-db
```

Or use the "Initialize Database" button in the UI after starting the app.

## 🎮 Running the Application

### Local Development

#### Terminal 1 - Backend Server
```bash
npm start
# Server runs on http://localhost:3000
```

#### Terminal 2 - Frontend Dev Server
```bash
cd client
npm run dev
# Frontend runs on http://localhost:5173
```

Visit `http://localhost:5173` in your browser.

### Using the Application

1. **Initialize Database**: Click "Initialize Database" to create tables
2. **Process Emails**: Click "Process Mock Emails" to load and summarize emails
3. **Filter**: Use the category dropdown to filter emails
4. **Re-summarize**: Click the 🔄 button on any email to regenerate its summary
5. **Delete**: Click the 🗑️ button to remove an email
6. **Export**: Click "Export CSV" to download all summaries

## 🔧 API Endpoints

### Database Management
- `POST /api/init-db` - Initialize database tables

### Email Operations
- `POST /api/process-emails` - Process mock emails with AI
- `GET /api/summaries` - Get all email summaries
- `GET /api/summaries?category=Meeting` - Get filtered summaries
- `GET /api/summaries/:id` - Get single summary
- `POST /api/summaries/:id/re-summarize` - Re-summarize an email
- `DELETE /api/summaries/:id` - Delete a summary

### Utility Endpoints
- `GET /api/categories` - Get all available categories
- `GET /api/summaries/export` - Export summaries as CSV
- `GET /health` - Server health check

## 📁 Project Structure

```
email-summarizer-workflow/
├── server.js                 # Express server & API routes
├── package.json             # Backend dependencies
├── .env                     # Environment variables (not in git)
├── .env.example            # Environment template
│
├── db/
│   ├── schema.js           # Drizzle ORM schema
│   └── client.js           # Database connection
│
├── services/
│   └── openai.js           # OpenAI API integration
│
├── data/
│   └── mock-emails.json    # Sample email data
│
├── client/                  # React frontend
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   └── src/
│       ├── main.tsx        # React entry point
│       ├── App.tsx         # Main application
│       ├── App.css
│       ├── api.ts          # API service layer
│       ├── types.ts        # TypeScript types
│       └── components/
│           ├── EmailCard.tsx
│           └── EmailCard.css
│
└── README.md               # This file
```

## 🎨 Design Decisions

### Architecture Choices

1. **Modular Backend Structure**
   - Separated concerns: routes, services, database
   - Makes code maintainable and testable
   - Easy to add new features

2. **Drizzle ORM over Prisma**
   - Lighter weight and faster
   - SQL-like syntax familiar to developers
   - Better TypeScript inference

3. **Express over Fastify**
   - More documentation and examples
   - Larger ecosystem
   - Easier for beginners (as per assignment)

4. **Component-Based React**
   - Reusable EmailCard component
   - Clean separation of concerns
   - Easy to add new features

### AI Integration

1. **Batch Processing**
   - Process multiple emails efficiently
   - Small delays between calls to avoid rate limits
   - Error handling for individual failures

2. **JSON Response Format**
   - Used OpenAI's JSON mode for structured output
   - Ensures consistent parsing
   - Reduces parsing errors

3. **Two-Step Process**
   - First call: summarize + categorize
   - Second call: extract keywords
   - Allows for independent features

### Database Schema

Simple, normalized schema:
- Single table for email summaries
- Proper indexing on frequently queried fields
- Timestamps for audit trail

### Frontend Design

1. **TypeScript for Type Safety**
   - Prevents runtime errors
   - Better IDE support
   - Self-documenting code

2. **API Service Layer**
   - Centralized API calls
   - Easy to modify endpoints
   - Reusable across components

3. **Loading States**
   - Per-item loading indicators
   - Prevents duplicate actions
   - Better UX

## 🚢 Deployment to Replit

### Method 1: Import from GitHub

1. Push code to GitHub
2. Go to Replit → Create → Import from GitHub
3. Enter your repository URL
4. Replit will auto-detect Node.js

### Method 2: Manual Upload

1. Create new Node.js Repl
2. Upload files via Replit's file manager
3. Replit will detect `package.json`

### Configure Replit

1. Add environment variables (Secrets):
   - `DATABASE_URL`
   - `OPENAI_API_KEY`
   - `PORT`

2. Replit will auto-install dependencies

3. Click "Run" to start the server

### Access the Application

- Backend: `https://your-repl-name.username.repl.co`
- Frontend: You may need to configure Replit to serve the frontend

## 🧪 Testing the Application

### Manual Testing Checklist

- [ ] Server starts without errors
- [ ] Database connection works
- [ ] Can initialize database
- [ ] Can process mock emails
- [ ] Summaries appear in UI
- [ ] Category filter works
- [ ] Re-summarize works
- [ ] Delete works
- [ ] CSV export works
- [ ] UI is responsive

### Sample API Tests (using curl)

```bash
# Health check
curl http://localhost:3000/health

# Initialize database
curl -X POST http://localhost:3000/api/init-db

# Process emails
curl -X POST http://localhost:3000/api/process-emails

# Get summaries
curl http://localhost:3000/api/summaries

# Get categories
curl http://localhost:3000/api/categories
```

## 🐛 Troubleshooting

### Common Issues

**Issue**: Database connection fails
- **Solution**: Verify `DATABASE_URL` in `.env`
- Check Neon DB is active

**Issue**: OpenAI API errors
- **Solution**: Verify `OPENAI_API_KEY`
- Check API quota/limits
- Ensure key has proper permissions

**Issue**: CORS errors
- **Solution**: Backend CORS is configured
- Check frontend API URL in `api.ts`

**Issue**: Frontend can't connect to backend
- **Solution**: Update `VITE_API_URL` in client
- Ensure backend is running on correct port

## 🔐 Security Notes

- Never commit `.env` file
- Use `.env.example` as template
- Rotate API keys regularly
- Use environment variables in production
- Sanitize user inputs (if adding user input features)

## 📈 Future Enhancements

Potential improvements:
- [ ] User authentication
- [ ] Real email integration (IMAP/Gmail API)
- [ ] Advanced filtering (date range, sender)
- [ ] Email attachments support
- [ ] Sentiment analysis
- [ ] Priority/urgency detection
- [ ] Email threading
- [ ] Search functionality
- [ ] Dark mode
- [ ] Mobile app

## 📝 Assignment Compliance

This project fulfills all assignment requirements:

✅ **Requirements**
1. Load mock emails (JSON) ✓
2. OpenAI summarization & categorization ✓
3. Neon DB + Drizzle ORM storage ✓
4. React dashboard with filtering ✓
5. Re-summarize & delete actions ✓

✅ **Tech Stack**
- React 18 + TypeScript ✓
- Node.js + Express + Drizzle + Neon ✓
- OpenAI API ✓

✅ **Bonus Features**
- Keyword extraction ✓
- CSV export endpoint ✓

✅ **Deliverables**
- Working project ✓
- Source code ✓
- README with setup & design decisions ✓

## 👨‍💻 Development Notes

- **Expected completion time**: 2-3 hours
- **Actual time**: Varies based on experience
- **Key challenges**: OpenAI rate limits, async handling
- **Learning points**: AI integration, ORM usage, full-stack flow

## 📞 Support

For issues or questions:
1. Check this README
2. Review error messages
3. Check console logs
4. Verify environment variables

## 📜 License

MIT License - Feel free to use for learning purposes

---

**Built with ❤️ for the Captivix Technical Assignment**
