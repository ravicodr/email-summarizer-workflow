#!/bin/bash

echo "🚀 Email Summarizer Setup Script"
echo "================================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your credentials:"
    echo "   - DATABASE_URL (from Neon)"
    echo "   - OPENAI_API_KEY"
    echo ""
else
    echo "✅ .env file already exists"
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd client
npm install
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your credentials"
echo "2. Run 'npm start' to start the backend"
echo "3. In another terminal, run 'cd client && npm run dev' to start the frontend"
echo "4. Open http://localhost:5173 in your browser"
echo ""
