#!/bin/bash

echo "🚀 Setting up Court Data Fetcher Database..."
echo ""

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "📋 Step 1: Creating database tables..."
npm run db:setup

if [ $? -eq 0 ]; then
    echo "✅ Database tables created successfully!"
    echo ""
    echo "📋 Step 2: Adding sample data..."
    npm run db:seed
    
    if [ $? -eq 0 ]; then
        echo "✅ Sample data added successfully!"
        echo ""
        echo "🎉 Database setup completed!"
        echo ""
        echo "📝 Next steps:"
        echo "   1. Restart your development server: npm run dev"
        echo "   2. Visit http://localhost:3000"
        echo "   3. Try searching for case numbers: 123, 456, 789"
        echo ""
        echo "🔍 Test cases:"
        echo "   • Case 123 (Civil) - Full case with orders"
        echo "   • Case 456 (Criminal) - Case with judgment"  
        echo "   • Case 789 (Writ) - Active petition"
        echo "   • Case 999 - Case not found (error test)"
    else
        echo "⚠️ Sample data seeding failed, but tables are created."
        echo "You can still use the application - it will work without sample data."
    fi
else
    echo "❌ Database setup failed. Please check the error messages above."
    echo ""
    echo "💡 Common solutions:"
    echo "   1. Make sure PostgreSQL is running"
    echo "   2. Check your .env file has correct database credentials"
    echo "   3. Ensure the database 'court_app' exists"
    echo "   4. Verify the user has proper permissions"
    exit 1
fi
echo "🚀 Database setup script completed successfully!"