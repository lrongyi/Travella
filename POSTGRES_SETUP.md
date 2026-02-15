# PostgreSQL Local Setup Guide

## Install PostgreSQL

```bash
# Install PostgreSQL via Homebrew
brew install postgresql@16

# Start PostgreSQL service
brew services start postgresql@16

# Add to PATH (add this to your ~/.zshrc)
echo 'export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

## Create Database and User

```bash
# Connect to PostgreSQL (default user is your macOS username)
psql postgres

# Inside psql, run these commands:
CREATE DATABASE travella;
CREATE USER travella_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE travella TO travella_user;
\q
```

## Update Backend .env

Replace the DATABASE_URL in `backend/.env` with:

```
DATABASE_URL="postgresql://travella_user:your_secure_password@localhost:5432/travella?schema=public"
```

## Run Migrations

```bash
cd backend
npx prisma migrate deploy  # Apply existing migrations
# OR
npx prisma migrate dev     # Apply and sync schema
npx prisma generate        # Regenerate Prisma client
```

## Verify Connection

```bash
cd backend
npx prisma studio  # Opens visual database browser at http://localhost:5555
```

---

## Alternative: Use Docker (easier setup)

```bash
# Start PostgreSQL in Docker
docker run --name travella-postgres \
  -e POSTGRES_DB=travella \
  -e POSTGRES_USER=travella_user \
  -e POSTGRES_PASSWORD=your_secure_password \
  -p 5432:5432 \
  -d postgres:16

# Connection string for .env:
DATABASE_URL="postgresql://travella_user:your_secure_password@localhost:5432/travella?schema=public"
```

To stop: `docker stop travella-postgres`
To start: `docker start travella-postgres`
To remove: `docker rm -f travella-postgres`

---

## Quick Start Script

Save this as `setup-postgres.sh`:

```bash
#!/bin/bash

echo "🐘 Setting up PostgreSQL for Travella..."

# Install PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "Installing PostgreSQL..."
    brew install postgresql@16
    brew services start postgresql@16
fi

# Create database and user
echo "Creating database and user..."
psql postgres -c "CREATE DATABASE travella;" 2>/dev/null || echo "Database already exists"
psql postgres -c "CREATE USER travella_user WITH PASSWORD 'travella_dev_password';" 2>/dev/null || echo "User already exists"
psql postgres -c "GRANT ALL PRIVILEGES ON DATABASE travella TO travella_user;"

echo ""
echo "✅ PostgreSQL setup complete!"
echo ""
echo "Add this to backend/.env:"
echo 'DATABASE_URL="postgresql://travella_user:travella_dev_password@localhost:5432/travella?schema=public"'
```

Run with: `chmod +x setup-postgres.sh && ./setup-postgres.sh`
