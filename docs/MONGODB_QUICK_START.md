# MongoDB Quick Start Guide

This is a condensed quick-start guide for setting up MongoDB locally. For detailed instructions, see [MONGODB_SETUP.md](./MONGODB_SETUP.md).

## Quick Setup (macOS)

```bash
# 1. Install MongoDB via Homebrew
brew tap mongodb/brew
brew install mongodb-community@7.0

# 2. Start MongoDB
brew services start mongodb-community@7.0

# 3. Clone and setup project
git clone https://github.com/ahmadJT/workout-lol.git
cd workout-lol
yarn install

# 4. Configure environment
cp .env.dist .env
# Edit .env and set:
# MONGODB_URI=mongodb://localhost:27017/workout-lol
# SESSION_SECRET=<generate-random-secret>
# PASSWORD_HASH_SECRET=<generate-uuid>

# 5. Import database
mongorestore --uri mongodb://localhost:27017/workout-lol --collection exercises server/db/seed/exercises.bson

# 6. Start application
yarn dev
```

## Quick Setup (Windows)

```cmd
# 1. Download and install MongoDB from:
# https://www.mongodb.com/try/download/community

# 2. Start MongoDB service
net start MongoDB

# 3. Clone and setup project
git clone https://github.com/ahmadJT/workout-lol.git
cd workout-lol
yarn install

# 4. Configure environment
copy .env.dist .env
# Edit .env and set:
# MONGODB_URI=mongodb://localhost:27017/workout-lol
# SESSION_SECRET=<generate-random-secret>
# PASSWORD_HASH_SECRET=<generate-uuid>

# 5. Import database
mongorestore --uri mongodb://localhost:27017/workout-lol --collection exercises server/db/seed/exercises.bson

# 6. Start application
yarn dev
```

## Quick Setup (Linux - Ubuntu/Debian)

```bash
# 1. Install MongoDB
curl -fsSL https://pgp.mongodb.com/server-7.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

sudo apt-get update
sudo apt-get install -y mongodb-org

# 2. Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# 3. Clone and setup project
git clone https://github.com/ahmadJT/workout-lol.git
cd workout-lol
yarn install

# 4. Configure environment
cp .env.dist .env
# Edit .env and set:
# MONGODB_URI=mongodb://localhost:27017/workout-lol
# SESSION_SECRET=<generate-random-secret>
# PASSWORD_HASH_SECRET=<generate-uuid>

# 5. Import database
mongorestore --uri mongodb://localhost:27017/workout-lol --collection exercises server/db/seed/exercises.bson

# 6. Start application
yarn dev
```

## Quick Setup (Docker - All Platforms)

```bash
# 1. Clone project
git clone https://github.com/ahmadJT/workout-lol.git
cd workout-lol

# 2. Configure environment
cp .env.docker .env

# 3. Start everything with Docker
docker compose -f docker/docker-compose.yml up -d --build

# 4. Wait for services to start
docker ps

# 5. Open browser
# Navigate to http://localhost:3000
```

## Verify Installation

```bash
# Check MongoDB is running
mongosh --eval "db.adminCommand('ping')"

# Connect to database
mongosh mongodb://localhost:27017/workout-lol

# In MongoDB shell, check data:
show collections
db.exercises.countDocuments()
db.users.countDocuments()
```

## Common Commands

### MongoDB Service Management

```bash
# macOS (Homebrew)
brew services start mongodb-community@7.0
brew services stop mongodb-community@7.0
brew services restart mongodb-community@7.0
brew services list

# Linux (systemd)
sudo systemctl start mongod
sudo systemctl stop mongod
sudo systemctl restart mongod
sudo systemctl status mongod

# Windows
net start MongoDB
net stop MongoDB
```

### Database Operations

```bash
# Connect to database
mongosh mongodb://localhost:27017/workout-lol

# Backup database
mongodump --uri mongodb://localhost:27017/workout-lol --out ./backup

# Restore database
mongorestore --uri mongodb://localhost:27017/workout-lol --dir ./backup/workout-lol

# Drop database (careful!)
mongosh mongodb://localhost:27017/workout-lol --eval "db.dropDatabase()"
```

### Application Commands

```bash
# Install dependencies
yarn install

# Start development server
yarn dev

# Build for production
yarn build

# Start production server
yarn start

# Run linter
yarn lint

# Format code
yarn format
```

## Environment Variables

Required variables in `.env`:

```env
# MongoDB connection (local)
MONGODB_URI=mongodb://localhost:27017/workout-lol

# MongoDB connection (Atlas cloud)
# MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/workout-lol?retryWrites=true&w=majority

# Session cookie signing
SESSION_SECRET=your-random-secret-here

# Password hashing
PASSWORD_HASH_SECRET=your-uuid-here

# Optional: OAuth providers
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
TWITTER_CLIENT_ID=your-twitter-client-id
TWITTER_CLIENT_SECRET=your-twitter-client-secret
```

## Troubleshooting

### MongoDB won't start

```bash
# Check if port 27017 is already in use
lsof -i :27017  # macOS/Linux
netstat -ano | findstr :27017  # Windows

# Check MongoDB logs
# macOS: /opt/homebrew/var/log/mongodb/mongo.log
# Linux: /var/log/mongodb/mongod.log
# Windows: C:\Program Files\MongoDB\Server\7.0\log\mongod.log
```

### Can't connect to database

```bash
# Verify MongoDB is running
mongosh --eval "db.adminCommand('ping')"

# Check .env file has correct MONGODB_URI
cat .env | grep MONGODB_URI

# Test connection manually
mongosh mongodb://localhost:27017/workout-lol
```

### No data in application

```bash
# Verify data was imported
mongosh mongodb://localhost:27017/workout-lol --eval "db.exercises.countDocuments()"

# Re-import if needed
mongorestore --uri mongodb://localhost:27017/workout-lol --collection exercises server/db/seed/exercises.bson --drop
```

## Next Steps

- Read the full [MongoDB Setup Guide](./MONGODB_SETUP.md) for detailed information
- Check the [README.md](../README.md) for project-specific documentation
- Visit [MongoDB Documentation](https://docs.mongodb.com/) for MongoDB help
- Visit [Vite Documentation](https://vitejs.dev/guide/) for frontend tooling help

## Support

For issues specific to this project, please open an issue on GitHub.
For MongoDB-specific issues, consult the [MongoDB Community Forums](https://www.mongodb.com/community/forums/).
