# Documentation

This directory contains detailed documentation for the workout-lol project.

## Available Documentation

### MongoDB Setup

- **[MONGODB_SETUP.md](./MONGODB_SETUP.md)** - Comprehensive guide for installing, configuring, and initializing MongoDB locally
  - Detailed installation instructions for macOS, Windows, and Linux
  - Configuration steps and environment setup
  - Multiple database initialization methods
  - Database schema documentation
  - Troubleshooting guide
  - Additional resources

- **[MONGODB_QUICK_START.md](./MONGODB_QUICK_START.md)** - Quick reference guide for MongoDB setup
  - Fast setup commands for all platforms
  - Common MongoDB and application commands
  - Quick troubleshooting tips
  - Environment variable reference

## Quick Links

### For First-Time Setup

1. Start with [MONGODB_QUICK_START.md](./MONGODB_QUICK_START.md) if you want to get up and running quickly
2. Refer to [MONGODB_SETUP.md](./MONGODB_SETUP.md) for detailed explanations and troubleshooting

### For Specific Tasks

- **Installing MongoDB**: See [MONGODB_SETUP.md - Installation](./MONGODB_SETUP.md#installation)
- **Configuring Environment**: See [MONGODB_SETUP.md - Configuration](./MONGODB_SETUP.md#configuration)
- **Importing Database**: See [MONGODB_SETUP.md - Database Initialization](./MONGODB_SETUP.md#database-initialization)
- **Troubleshooting**: See [MONGODB_SETUP.md - Troubleshooting](./MONGODB_SETUP.md#troubleshooting)
- **Quick Commands**: See [MONGODB_QUICK_START.md - Common Commands](./MONGODB_QUICK_START.md#common-commands)

## Project Overview

This project is a workout generator application built with:

- **React + Vite** - Frontend
- **Express** - API server
- **MongoDB** - Database for storing exercises and user data
- **Passport.js** - Authentication (local, Google, X/Twitter)
- **Tailwind CSS** - Styling

### Database Collections

The application uses two main MongoDB collections:

1. **exercises** - Contains workout exercise data including:
   - Exercise names and descriptions
   - Target muscle groups
   - Difficulty levels
   - Required equipment
   - Step-by-step instructions
   - Demonstration images

2. **users** - Contains user account information including:
   - Email and password (hashed)
   - User profile slugs
   - Saved workouts
   - OAuth provider information

## Getting Help

- **Project Issues**: Open an issue on the [GitHub repository](https://github.com/ahmadJT/workout-lol)
- **MongoDB Help**: Visit [MongoDB Documentation](https://docs.mongodb.com/)
- **Vite Help**: Visit [Vite Documentation](https://vitejs.dev/guide/)
- **General Questions**: Check the main [README.md](../README.md)

## Contributing

If you'd like to improve this documentation:

1. Fork the repository
2. Make your changes
3. Submit a pull request

Please ensure documentation is:

- Clear and concise
- Well-organized with proper headings
- Includes code examples where appropriate
- Tested and verified to work

## Additional Resources

- [MongoDB Official Documentation](https://docs.mongodb.com/)
- [MongoDB University](https://university.mongodb.com/) - Free courses
- [Vite Documentation](https://vitejs.dev/guide/)
- [Passport.js Documentation](https://www.passportjs.org/docs/)
