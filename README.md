# Court Data Fetcher & Mini-Dashboard

A modern web application for fetching and displaying case information from Indian courts, specifically targeting the Delhi High Court with PostgreSQL database integration.

## 🏛️ Target Court

**Delhi High Court** (https://delhihighcourt.nic.in/)

This application is designed to work with the Delhi High Court's public case search system, providing users with an intuitive interface to search for case details and access comprehensive case metadata.

## ✨ Features

### Core Functionality
- **Case Search**: Simple form interface with dropdowns for Case Type, Case Number, and Filing Year
- **Comprehensive Display**: Shows parties' names, filing dates, next hearing dates, and order/judgment links
- **Document Access**: Direct links to download PDF orders and judgments
- **Query Logging**: All searches are logged in PostgreSQL database with full response data
- **Error Handling**: User-friendly error messages for invalid cases or system issues

### Database Features
- **PostgreSQL Integration**: Full relational database with ACID compliance
- **Connection Pooling**: Efficient database connection management
- **Transaction Support**: Atomic operations for data integrity
- **Comprehensive Schema**: Normalized tables for cases, parties, orders, judgments, and timeline

### UI/UX Features
- **Minimalistic Design**: Clean, professional interface using shadcn/ui components
- **Responsive Layout**: Works seamlessly on desktop and mobile devices
- **Real-time Feedback**: Loading states and toast notifications
- **Recent Searches**: Quick access to previously searched cases
- **Case Timeline**: Visual timeline of case events and milestones

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 with App Router, React, TypeScript
- **UI Components**: shadcn/ui, Tailwind CSS
- **Backend**: Next.js Server Actions
- **Database**: PostgreSQL with connection pooling
- **Icons**: Lucide React
- **Notifications**: Sonner

## 📋 Supported Case Types

- Civil Cases
- Criminal Cases  
- Writ Petitions
- Appeals
- Revision Petitions

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

### Installation

1. **Clone the repository:**
\`\`\`bash
git clone <repository-url>
cd court-data-fetcher
\`\`\`

2. **Install dependencies:**
\`\`\`bash
npm install
\`\`\`

3. **Setup PostgreSQL:**
\`\`\`bash
# Create database and user (see DATABASE_SETUP.md for details)
sudo -u postgres psql
CREATE DATABASE court_data;
CREATE USER court_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE court_data TO court_user;
\q
\`\`\`

4. **Configure environment:**
\`\`\`bash
cp .env.example .env.local
# Edit .env.local with your database credentials
\`\`\`

5. **Initialize database:**
\`\`\`bash
npm run db:setup
npm run db:seed
\`\`\`

6. **Start the development server:**
\`\`\`bash
npm run dev
\`\`\`

7. **Open [http://localhost:3000](http://localhost:3000) in your browser**

## 🔍 How to Use

1. **Select Case Type**: Choose from the dropdown (Civil, Criminal, Writ, etc.)
2. **Enter Case Number**: Input the case number (e.g., 123, 456)  
3. **Select Filing Year**: Choose the year when the case was filed
4. **Search**: Click the search button to fetch case details
5. **View Results**: Access comprehensive case information, parties, timeline, and documents

### Example Search
- Case Type: "Civil Cases"
- Case Number: "123" 
- Filing Year: "2024"

## 🗄️ Database Schema

\`\`\`sql
-- Main tables
query_logs (search history)
case_data (case details)
parties (petitioners/respondents)
orders (court orders)
judgments (final decisions)
timeline_events (case timeline)

-- Relationships
query_logs (1) → (1) case_data
case_data (1) → (many) parties
case_data (1) → (many) orders
case_data (1) → (many) judgments
case_data (1) → (many) timeline_events
\`\`\`

## 🔧 Database Commands

\`\`\`bash
# Setup database tables
npm run db:setup

# Seed with sample data
npm run db:seed

# Connect to database
psql -h localhost -U court_user -d court_data
\`\`\`

## 🔒 Security & Compliance

### Current Implementation
- **Mock Data**: For demonstration purposes, the app uses mock data instead of actual web scraping
- **Environment Variables**: Secure database credential management
- **Input Validation**: All user inputs are validated and sanitized
- **Error Handling**: Graceful handling of edge cases and failures
- **Connection Pooling**: Secure and efficient database connections

### Production Considerations
- **Legal Compliance**: Ensure compliance with court website terms of service
- **Rate Limiting**: Implement appropriate request throttling
- **CAPTCHA Handling**: Integrate with CAPTCHA solving services if required
- **Data Privacy**: Implement proper data retention and privacy policies
- **SSL/TLS**: Enable secure database connections

## 🧪 Testing

### Test Cases to Try
- **Valid Case**: Case Number "123" (returns mock data)
- **Invalid Case**: Case Number "999" or "404" (returns not found)
- **Different Case Types**: Try various case types and years

### Database Testing
\`\`\`sql
-- Check data integrity
SELECT COUNT(*) FROM query_logs;
SELECT COUNT(*) FROM case_data;

-- Test relationships
SELECT ql.*, cd.title 
FROM query_logs ql 
JOIN case_data cd ON ql.id = cd.query_id;
\`\`\`

## 🚢 Deployment

### Environment Variables
\`\`\`env
DATABASE_URL=postgresql://username:password@host:port/database
NODE_ENV=production
\`\`\`

### Docker Support
\`\`\`dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
\`\`\`

## 🔮 Future Enhancements

- **Multiple Courts**: Support for additional district courts
- **Advanced Search**: Search by party names, judge, date ranges
- **Case Alerts**: Email notifications for case updates
- **API Integration**: Direct integration with official court APIs
- **Document OCR**: Text extraction from PDF documents
- **Analytics Dashboard**: Search statistics and trends
- **Real-time Updates**: WebSocket-based live updates

## ⚖️ Legal Disclaimer

This application is for educational and demonstration purposes. When deploying for production use:

1. Ensure compliance with court website terms of service
2. Respect rate limits and server resources
3. Implement proper data privacy measures
4. Consider legal implications of automated data collection

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For questions or support, please open an issue on the GitHub repository.

---

**Note**: This is a demonstration application with PostgreSQL integration. Actual deployment would require proper legal clearance and compliance with court website policies.
