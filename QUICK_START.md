# Quick Start Guide

Get the CRM Lead Management System running in 5 minutes!

## Prerequisites
- **Node.js** installed (https://nodejs.org/)
- **MongoDB** running locally OR MongoDB Atlas account (https://www.mongodb.com/cloud/atlas)

## Step 1: Open Terminal/Command Prompt in Project Directory

```bash
cd c:\Users\HP\OneDrive\Desktop\task2
```

## Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages:
- express
- mongoose
- jsonwebtoken
- bcryptjs
- cors
- express-validator
- dotenv

## Step 3: Start MongoDB

### Option A: Local MongoDB
```bash
mongod
```

### Option B: MongoDB Atlas (Cloud)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account and cluster
3. Get connection string
4. Update `.env` file:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crm-leads?retryWrites=true&w=majority
```

## Step 4: Start the Server

```bash
npm start
```

You should see:
```
Server running on port 5000
MongoDB connected successfully
```

## Step 5: Open in Browser

Navigate to: **http://localhost:5000**

## Step 6: Create Admin Account

1. Click "Create one" link on login page
2. Enter name, email, and password
3. Password must be at least 6 characters
4. Click "Register"

## Step 7: Login

1. Use the email and password you just created
2. Click "Login"

## Step 8: Start Using!

- Click "Add New Lead" to create a lead
- Click "View" to see lead details
- Add notes and schedule follow-ups
- Update lead status as you progress

## Troubleshooting

### Port 5000 already in use
```bash
npm start -- --port 3000
# Then update .env PORT=3000
```

### MongoDB connection error
- Make sure MongoDB service is running
- For local: run `mongod` command
- For Atlas: verify connection string in `.env`

### "Cannot GET /" error
- Make sure server is running on port 5000
- Try refreshing the page

### Login not working
- Clear browser cache and localStorage
- Try creating a new account
- Check .env JWT_SECRET is set

## Development Mode (Auto-reload)

```bash
npm run dev
```

Uses nodemon to restart server on file changes.

## File Structure
```
task2/
├── server.js              ← Main server file
├── models/                ← Database schemas
├── routes/                ← API endpoints
├── middleware/            ← Authentication
├── public/index.html      ← Frontend (open when server running)
├── public/css/style.css   ← Styles
├── public/js/app.js       ← JavaScript logic
├── .env                   ← Configuration
└── README.md              ← Full documentation
```

## API Endpoints Available

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

### Leads
- GET /api/leads
- POST /api/leads
- GET /api/leads/:id
- PUT /api/leads/:id
- DELETE /api/leads/:id

### Notes & Follow-ups
- POST /api/leads/:id/notes
- POST /api/leads/:id/followups

## Default Configuration

```
Server: localhost:5000
Database: crm-leads
JWT Expiry: 7 days
Environment: development
```

## Next Steps

1. **Customize:** Edit `.env` for your configuration
2. **Database:** Switch to MongoDB Atlas for production
3. **Deploy:** Use Heroku, AWS, or DigitalOcean
4. **Enhance:** Add more features from README.md

## Need Help?

- Check **README.md** for detailed documentation
- See **API_TESTING.md** for API examples
- Look at console errors in browser DevTools
- Check terminal output for backend errors

---

**You're ready to manage leads! 🚀**
