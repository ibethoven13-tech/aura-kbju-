#!/bin/bash
set -e

echo "🚀 Setting up Hyper-Symbiosis AI System..."

# Check Python version
python_version=$(python --version 2>&1 | awk '{print $2}')
echo "Python version: $python_version"

# Install Python dependencies
echo "Installing Python dependencies..."
pip install -e ".[dev]"

# Install Node dependencies
echo "Installing Node dependencies..."
npm install

# Setup environment
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your ANTHROPIC_API_KEY"
fi

# Start n8n
echo "Starting n8n..."
docker-compose up -d

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your API keys"
echo "2. Run 'npm run dev' to start the dashboard"
echo "3. Run 'uv run uvicorn src.api.main:app --reload' to start the API"
