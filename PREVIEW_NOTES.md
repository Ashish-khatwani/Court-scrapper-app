# Preview Environment Notes

## 🔍 Current Environment: v0 Preview

This application is currently running in the v0 preview environment, which has the following characteristics:

### Database Configuration
- **Current Mode**: Mock Database (In-Memory)
- **Reason**: PostgreSQL client libraries don't work in browser-based preview environments
- **Data Persistence**: Data is reset on each preview session

### Features Available in Preview
✅ **Full UI/UX Experience**
- Complete search form functionality
- Case details display
- Recent queries sidebar
- Responsive design

✅ **Mock Data Operations**
- Search functionality with sample cases
- Case timeline and details
- Error handling demonstrations

✅ **Database Schema Preview**
- All database operations are simulated
- Proper data relationships maintained
- Transaction-like behavior

### Test Cases for Preview
Try these case numbers to see different scenarios:

**Working Cases:**
- Case Number: `123` (Civil case with full details)
- Case Number: `456` (Criminal case with judgment)
- Case Number: `789` (Writ petition, active)

**Error Cases:**
- Case Number: `999` (Case not found)
- Case Number: `404` (Case not found)
- Case Number: `000` (Case not found)

### Production Deployment
When deployed to a real server environment, the application will:

🔄 **Automatically Switch to PostgreSQL**
- Detect server environment
- Use real PostgreSQL connections
- Persist data across sessions

🔧 **Setup Requirements**
\`\`\`bash
# Install PostgreSQL
npm install pg @types/pg

# Setup database
npm run db:setup
npm run db:seed

# Deploy with environment variables
DATABASE_URL=postgresql://user:pass@host:port/db
\`\`\`

### Environment Detection
The application automatically detects the environment:

\`\`\`typescript
// Preview/Browser Environment
const isPreviewEnvironment = typeof window !== 'undefined' || !process.env.DATABASE_URL

if (isPreviewEnvironment) {
  // Use mock database
} else {
  // Use PostgreSQL
}
\`\`\`

### Database Status Indicator
Look for the database status badge in the header:
- 🟢 **Mock (Preview)** - Currently in preview mode
- 🟢 **PostgreSQL** - Connected to real database
- 🔴 **Offline** - Database connection issues

This ensures the application works perfectly in both preview and production environments!
