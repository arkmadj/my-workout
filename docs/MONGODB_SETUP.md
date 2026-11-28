# MongoDB Local Setup Guide

This guide provides detailed instructions for installing, configuring, and initializing MongoDB locally for the workout-lol project.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
  - [macOS](#macos)
  - [Windows](#windows)
  - [Linux (Ubuntu/Debian)](#linux-ubuntudebian)
- [Configuration](#configuration)
- [Database Initialization](#database-initialization)
- [Verification](#verification)
- [Troubleshooting](#troubleshooting)

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager
- Terminal/Command Line access

## Installation

### macOS

#### Option 1: Using Homebrew (Recommended)

1. **Install Homebrew** (if not already installed):

   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

2. **Tap the MongoDB Homebrew Tap**:

   ```bash
   brew tap mongodb/brew
   ```

3. **Install MongoDB Community Edition**:

   ```bash
   brew install mongodb-community@7.0
   ```

4. **Start MongoDB as a service**:

   ```bash
   brew services start mongodb-community@7.0
   ```

   Or run MongoDB manually:

   ```bash
   mongod --config /opt/homebrew/etc/mongod.conf
   ```

5. **Verify MongoDB is running**:
   ```bash
   brew services list
   ```

#### Option 2: Manual Installation

1. Download MongoDB Community Server from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Extract the archive to your desired location
3. Add MongoDB binaries to your PATH
4. Create data directory: `mkdir -p /usr/local/var/mongodb`
5. Create log directory: `mkdir -p /usr/local/var/log/mongodb`
6. Start MongoDB: `mongod --dbpath /usr/local/var/mongodb`

### Windows

1. **Download MongoDB**:
   - Visit [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - Select Windows platform
   - Download the MSI installer

2. **Run the Installer**:
   - Double-click the downloaded `.msi` file
   - Choose "Complete" installation
   - Install MongoDB as a Windows Service (recommended)
   - Install MongoDB Compass (optional GUI tool)

3. **Verify Installation**:
   - Open Command Prompt
   - Run: `mongod --version`

4. **Start MongoDB Service**:
   ```cmd
   net start MongoDB
   ```

### Linux (Ubuntu/Debian)

1. **Import MongoDB public GPG key**:

   ```bash
   curl -fsSL https://pgp.mongodb.com/server-7.0.asc | \
      sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg \
      --dearmor
   ```

2. **Create list file for MongoDB**:

   ```bash
   echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
   ```

3. **Update package database**:

   ```bash
   sudo apt-get update
   ```

4. **Install MongoDB**:

   ```bash
   sudo apt-get install -y mongodb-org
   ```

5. **Start MongoDB**:

   ```bash
   sudo systemctl start mongod
   ```

6. **Enable MongoDB to start on boot**:
   ```bash
   sudo systemctl enable mongod
   ```

## Configuration

### 1. Create Environment File

Copy the `.env.dist` file to `.env`:

```bash
cp .env.dist .env
```

### 2. Configure MongoDB Connection String

Edit the `.env` file and update the `MONGODB_URI` for local development:

**For local MongoDB without authentication:**

```env
MONGODB_URI=mongodb://localhost:27017/workout-lol
```

**For local MongoDB with authentication:**

```env
MONGODB_URI=mongodb://username:password@localhost:27017/workout-lol?authSource=admin
```

### 3. Configure Other Environment Variables

Update the remaining environment variables in `.env`:

```env
SESSION_SECRET=your-random-secret-here  # required in production
PASSWORD_HASH_SECRET=your-uuid-here  # Generate at https://www.uuidgenerator.net/version4

# Optional: Social logins
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
TWITTER_CLIENT_ID=your-twitter-client-id
TWITTER_CLIENT_SECRET=your-twitter-client-secret
```

## Database Initialization

Exercise seed data lives in `server/db/seed/`:

- **exercises.bson**: the exercise documents
- **exercises.metadata.json**: collection indexes/options, read automatically by `mongorestore`

The `users` collection needs no seeding; it is created when the first user signs up.

### Local MongoDB

1. **Ensure MongoDB is running**:

   ```bash
   mongosh --eval "db.adminCommand('ping')"
   ```

2. **Restore the exercises collection**:

   ```bash
   mongorestore --uri mongodb://localhost:27017/workout-lol \
     --collection exercises \
     server/db/seed/exercises.bson
   ```

   > Don't use `mongoimport` on `exercises.metadata.json`: that file describes indexes and would be
   > inserted as a bogus document. `mongorestore` picks it up from next to the `.bson` file.

### MongoDB Atlas (Cloud)

1. **Get your connection string** from the MongoDB Atlas dashboard
2. **Update your `.env` file**:

   ```env
   MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/workout-lol?retryWrites=true&w=majority
   ```

3. **Restore the exercises collection**:

   ```bash
   mongorestore --uri "mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/workout-lol" \
     --collection exercises \
     server/db/seed/exercises.bson
   ```

### Docker

`docker compose -f docker/docker-compose.yml up` seeds the container database automatically via the
`mongoseed` service (`docker/mongo-init.sh`).

## Verification

### 1. Verify MongoDB Connection

```bash
mongosh mongodb://localhost:27017/workout-lol
```

### 2. Check Collections

Once connected to MongoDB shell:

```javascript
// Show all collections
show collections

// Count documents in exercises collection
db.exercises.countDocuments()

// Count documents in users collection
db.users.countDocuments()

// View a sample exercise
db.exercises.findOne()

// View a sample user
db.users.findOne()
```

### 3. Test the Application

1. **Install project dependencies**:

   ```bash
   yarn install
   # or
   npm install
   ```

2. **Start the development server**:

   ```bash
   yarn dev
   # or
   npm run dev
   ```

3. **Open your browser** to `http://localhost:3000`

4. **Verify functionality**:
   - Browse exercises
   - Create a user account
   - Test workout generation

## Database Schema

### Collections

#### exercises

Contains workout exercise data with the following structure:

- `_id`: ObjectId
- `name`: String - Exercise name
- `category`: String - Exercise category (e.g., "Barbell", "Dumbbell")
- `difficulty`: String - Difficulty level (e.g., "Beginner", "Intermediate", "Advanced")
- `equipment`: Array - Required equipment
- `targets`: Array - Target muscle groups
- `instructions`: Array - Step-by-step instructions
- `images`: Array - Exercise demonstration images

#### users

Contains user account data with the following structure:

- `_id`: ObjectId
- `email`: String - User email address
- `password`: String - Hashed password
- `slug`: String - Unique user slug for profile URLs
- `workouts`: Array - User's saved workouts (optional)
- `provider`: String - OAuth provider (optional, e.g., "google", "twitter")

## Troubleshooting

### MongoDB Connection Issues

**Problem**: Cannot connect to MongoDB

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions**:

1. Verify MongoDB is running:

   ```bash
   # macOS (Homebrew)
   brew services list

   # Linux
   sudo systemctl status mongod

   # Windows
   net start MongoDB
   ```

2. Check if port 27017 is in use:

   ```bash
   # macOS/Linux
   lsof -i :27017

   # Windows
   netstat -ano | findstr :27017
   ```

3. Restart MongoDB service:

   ```bash
   # macOS (Homebrew)
   brew services restart mongodb-community@7.0

   # Linux
   sudo systemctl restart mongod

   # Windows
   net stop MongoDB && net start MongoDB
   ```

### Import/Restore Issues

**Problem**: mongoimport or mongorestore command not found

**Solution**: Add MongoDB bin directory to your PATH:

```bash
# macOS (Homebrew)
export PATH="/opt/homebrew/opt/mongodb-community@7.0/bin:$PATH"

# Linux
export PATH="/usr/bin:$PATH"

# Windows
# Add C:\Program Files\MongoDB\Server\7.0\bin to System PATH
```

**Problem**: Authentication failed during import

**Solution**:

1. If using local MongoDB without auth, remove authentication parameters
2. If using MongoDB with auth, ensure credentials are correct
3. Use `--authenticationDatabase admin` flag if needed

### Application Issues

**Problem**: Application can't connect to database

**Solutions**:

1. Verify `.env` file exists and contains correct `MONGODB_URI`
2. Check MongoDB is running
3. Verify database name matches in connection string and imports
4. Check application logs for specific error messages

**Problem**: No data showing in application

**Solutions**:

1. Verify data was imported successfully (see Verification section)
2. Check collection names match expected names (`exercises`, `users`)
3. Verify database name in connection string matches imported database

### Performance Issues

**Problem**: Slow query performance

**Solutions**:

1. Create indexes on frequently queried fields:

   ```javascript
   db.exercises.createIndex({ targets: 1 })
   db.exercises.createIndex({ category: 1 })
   db.exercises.createIndex({ difficulty: 1 })
   db.users.createIndex({ email: 1 }, { unique: true })
   db.users.createIndex({ slug: 1 }, { unique: true })
   ```

2. Monitor query performance:
   ```javascript
   db.exercises.find({ targets: 'Chest' }).explain('executionStats')
   ```

## Additional Resources

- [MongoDB Official Documentation](https://docs.mongodb.com/)
- [MongoDB University](https://university.mongodb.com/) - Free courses
- [MongoDB Compass](https://www.mongodb.com/products/compass) - GUI for MongoDB
- [MongoDB Shell (mongosh)](https://www.mongodb.com/docs/mongodb-shell/)
- [Vite Documentation](https://vitejs.dev/guide/)
- [Passport.js Documentation](https://www.passportjs.org/docs/)

## Docker Alternative

If you prefer using Docker instead of installing MongoDB locally, see the project's Docker setup:

```bash
# Copy Docker environment file
cp .env.docker .env

# Start all services with Docker Compose
docker compose -f docker/docker-compose.yml up -d --build

# Check service status
docker ps

# View logs
docker compose -f docker/docker-compose.yml logs -f
```

The Docker setup automatically:

- Installs MongoDB 7.0
- Creates the database with credentials
- Imports all dump files
- Starts the Express API (which also serves the built frontend)

For more details, see `docker/docker-compose.yml` and `docker/mongo-init.sh`.
