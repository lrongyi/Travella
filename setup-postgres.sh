#!/bin/bash

echo "🐘 Setting up PostgreSQL for Travella..."
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "PostgreSQL not found. Installing via Homebrew..."
    brew install postgresql@16
    
    # Start the service
    brew services start postgresql@16
    
    # Add to PATH
    export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"
    
    # Wait for service to start
    echo "Waiting for PostgreSQL to start..."
    sleep 3
else
    echo "✓ PostgreSQL already installed"
fi

# Database credentials
DB_NAME="travella"
DB_USER="travella_user"
DB_PASSWORD="travella_dev_password"

echo ""
echo "Creating database and user..."

# Create database
psql postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null
if [ $? -eq 0 ]; then
    echo "✓ Database '$DB_NAME' created"
else
    echo "✓ Database '$DB_NAME' already exists"
fi

# Create user
psql postgres -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';" 2>/dev/null
if [ $? -eq 0 ]; then
    echo "✓ User '$DB_USER' created"
else
    echo "✓ User '$DB_USER' already exists"
fi

# Grant privileges
psql postgres -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;" > /dev/null
echo "✓ Privileges granted"

# In PostgreSQL 15+, need to grant schema privileges
psql $DB_NAME -c "GRANT ALL ON SCHEMA public TO $DB_USER;" 2>/dev/null

# Update backend .env
echo ""
echo "Updating backend/.env..."

NEW_DB_URL="postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME?schema=public"

if [ -f backend/.env ]; then
    # Backup existing .env
    cp backend/.env backend/.env.backup
    echo "✓ Backed up backend/.env to backend/.env.backup"
    
    # Replace DATABASE_URL
    if grep -q "^DATABASE_URL=" backend/.env; then
        # Replace existing DATABASE_URL
        if [[ "$OSTYPE" == "darwin"* ]]; then
            sed -i '' "s|^DATABASE_URL=.*|DATABASE_URL=\"$NEW_DB_URL\"|" backend/.env
        else
            sed -i "s|^DATABASE_URL=.*|DATABASE_URL=\"$NEW_DB_URL\"|" backend/.env
        fi
        echo "✓ Updated DATABASE_URL in backend/.env"
    else
        # Add DATABASE_URL if not present
        echo "DATABASE_URL=\"$NEW_DB_URL\"" >> backend/.env
        echo "✓ Added DATABASE_URL to backend/.env"
    fi
else
    echo "⚠️  backend/.env not found. Please create it manually."
fi

# Run Prisma migrations
echo ""
echo "Running Prisma migrations..."
cd backend

if npx prisma migrate deploy 2>/dev/null; then
    echo "✓ Migrations applied successfully"
else
    echo "⚠️  Migration failed. Trying prisma migrate dev..."
    npx prisma migrate dev --name init
fi

# Generate Prisma client
echo ""
echo "Generating Prisma client..."
npx prisma generate
echo "✓ Prisma client generated"

cd ..

echo ""
echo "✅ PostgreSQL setup complete!"
echo ""
echo "📍 Database: $DB_NAME"
echo "📍 User: $DB_USER"
echo "📍 Connection: postgresql://localhost:5432/$DB_NAME"
echo ""
echo "To view your database:"
echo "  cd backend && npx prisma studio"
echo ""
echo "To connect via psql:"
echo "  psql -U $DB_USER -d $DB_NAME"
