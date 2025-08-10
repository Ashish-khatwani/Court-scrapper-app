# Environment Detection & Database Fallback

## 🔄 How It Works

This application automatically detects the environment and chooses the appropriate database:

### Environment Detection
\`\`\`typescript
const isServerEnvironment = typeof window === "undefined" && process.env.NODE_ENV !== undefined
const hasPostgreSQL = isServerEnvironment && process.env.DATABASE_URL
const isPreviewEnvironment = !isServerEnvironment || typeof window !== "undefined"
\`\`\`

### Database Selection Logic
1. **Preview Environment** (v0, browser): Uses mock database
2. **Server with PostgreSQL**: Uses real PostgreSQL database
3. **Server without PostgreSQL**: Falls back to mock database
4. **Error Scenarios**: Gracefully falls back to mock database

## 🎯 Current Environment: Preview Mode

Since you're viewing this in the v0 preview environment, the application is using:

- ✅ **Mock Database**: In-memory storage
- ✅ **Consistent Data**: Same inputs = same outputs
- ✅ **Full Functionality**: All features work as expected
- ✅ **Error Handling**: Proper error scenarios

## 🚀 Production Deployment

When deployed to a real server with PostgreSQL:

### 1. Environment Variables
\`\`\`env
DATABASE_URL=postgresql://user:password@host:port/database
NODE_ENV=production
\`\`\`

### 2. Automatic Detection
The application will automatically:
- Detect server environment
- Load PostgreSQL module dynamically
- Use real database operations
- Maintain data persistence

### 3. Fallback Safety
If PostgreSQL fails:
- Logs error details
- Falls back to mock database
- Continues functioning
- Notifies user of fallback mode

## 🔧 Database Status Indicator

The database status badge shows:
- 🟢 **PostgreSQL**: Real database connected
- 🟡 **Preview Mode**: Mock database (preview environment)
- 🔴 **Offline**: Database connection failed

## 🧪 Testing in Preview

Try these test cases:
- **Case 123**: Full case with orders and timeline
- **Case 456**: Criminal case with judgment
- **Case 789**: Writ petition (active)
- **Case 999**: Case not found scenario

All data is generated consistently based on input parameters, so the same case number will always return the same data structure.

## 📊 Features Available in Preview

✅ **Complete UI/UX**
- Search functionality
- Case details display
- Recent queries
- Error handling

✅ **Data Consistency**
- Deterministic data generation
- Proper relationships
- Realistic court data

✅ **Database Operations**
- Query logging
- Case data storage
- Relationship management
- Health monitoring

The application provides a full experience in preview mode while being ready for production PostgreSQL deployment!
