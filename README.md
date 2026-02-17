# CRM Lead Management System (Mini CRM)

A lightweight, full-stack Client Lead Management System built with Node.js, Express, MongoDB, and vanilla JavaScript.

## 🎯 Features

✅ **Lead Management**
- Create, read, update, and delete leads
- Track lead status (new, contacted, in-progress, converted, lost)
- Categorize leads by source (website, phone, email, referral, social media)
- Store company, budget, and contact information

✅ **Admin Authentication**
- User registration and login with JWT tokens
- Secure password hashing with bcryptjs
- Token-based API authentication
- Session persistence with localStorage

✅ **Notes & Follow-ups**
- Add detailed notes to each lead
- Schedule follow-up reminders with dates
- Track note authors and timestamps
- Monitor follow-up completion status

✅ **Dashboard Features**
- Search leads by name, email, or phone
- Filter by status and source
- Real-time lead status updates
- Responsive design for all devices

## 🏗️ Project Structure

```
task2/
├── models/
│   ├── User.js              # Admin user schema
│   └── Lead.js              # Lead data schema
├── routes/
│   ├── auth.js              # Authentication endpoints
│   └── leads.js             # Lead CRUD endpoints
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── public/
│   ├── index.html           # Main application page
│   ├── css/
│   │   └── style.css        # Application styles
│   └── js/
│       └── app.js           # Frontend JavaScript
├── server.js                # Express server setup
├── package.json             # Dependencies
├── .env                     # Environment variables
└── README.md                # This file
```

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (v4.0 or higher)
  - Local installation OR
  - MongoDB Atlas cloud database (https://www.mongodb.com/cloud/atlas)

## 🚀 Installation & Setup

### 1. Clone/Download the Project
```bash
cd task2
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables

Update the `.env` file with your configuration:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crm-leads
JWT_SECRET=your_secret_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

**For MongoDB Atlas:**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crm-leads?retryWrites=true&w=majority
```

### 4. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**Or use MongoDB Atlas** (update MONGODB_URI in .env with your connection string)

### 5. Start the Server

```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

Server will start on `http://localhost:5000`

### 6. Access the Application

Open your browser and navigate to:
```
http://localhost:5000
```

## 🔐 Authentication

### Register New Admin User
1. Click on the login page "Create one" link
2. Enter your name, email, and password
3. Password must be at least 6 characters
4. Account will be created with admin role

### Login
1. Use your registered email and password
2. JWT token will be stored in localStorage
3. Token is automatically included in API requests

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new admin user
- `POST /api/auth/login` - Login admin user
- `GET /api/auth/me` - Get current user profile (requires auth)

### Leads
- `POST /api/leads` - Create new lead
- `GET /api/leads` - Get all leads (requires auth)
  - Query Parameters: `status`, `source`, `search`
- `GET /api/leads/:id` - Get single lead (requires auth)
- `PUT /api/leads/:id` - Update lead (requires auth)
- `DELETE /api/leads/:id` - Delete lead (requires auth)

### Notes
- `POST /api/leads/:id/notes` - Add note to lead (requires auth)

### Follow-ups
- `POST /api/leads/:id/followups` - Add follow-up (requires auth)
- `PUT /api/leads/:id/followups/:followUpId` - Update follow-up status (requires auth)

## 📝 Database Schema

### User Schema
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['admin', 'user']),
  createdAt: Date
}
```

### Lead Schema
```javascript
{
  name: String,
  email: String,
  phone: String,
  source: String (enum: ['website', 'phone', 'referral', 'email', 'social-media', 'other']),
  status: String (enum: ['new', 'contacted', 'in-progress', 'converted', 'lost']),
  company: String,
  budget: Number,
  message: String,
  notes: [{
    author: ObjectId (ref: User),
    content: String,
    createdAt: Date
  }],
  followUps: [{
    date: Date,
    description: String,
    completed: Boolean,
    createdAt: Date
  }],
  assignedTo: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

## 🎯 How to Use

### Add a New Lead
1. Click "Add New Lead" button
2. Fill in required fields (Name, Email, Phone, Source)
3. Optionally add company, budget, and message
4. Click "Create Lead"

### View Lead Details
1. Click "View" button on any lead in the table
2. See comprehensive lead information
3. View all notes and follow-ups
4. Update lead status from dropdown

### Add Notes
1. Open lead detail
2. Click "Add Note" button
3. Enter note content
4. Note will show author and timestamp

### Schedule Follow-ups
1. Open lead detail
2. Click "Add Follow-up" button
3. Select date and time
4. Enter follow-up description
5. Follow-up will be tracked in the lead

### Search & Filter
1. Use search box to find by name, email, or phone
2. Filter by status (dropdown)
3. Filter by source (dropdown)
4. Click Refresh to reload all leads

### Update Lead Status
1. Open lead detail
2. Select new status from dropdown
3. Click "Update"
4. Status will be updated immediately

## 🛠️ Technology Stack

**Backend:**
- Node.js - Server runtime
- Express.js - Web framework
- MongoDB - Database
- Mongoose - ODM
- JWT - Authentication
- bcryptjs - Password hashing
- express-validator - Input validation

**Frontend:**
- HTML5 - Markup
- CSS3 - Styling
- JavaScript (Vanilla) - Logic
- Fetch API - HTTP requests

## 🔒 Security Features

- Password hashing with bcryptjs (10 salt rounds)
- JWT-based authentication
- Protected API endpoints
- Input validation with express-validator
- CORS enabled for safe cross-origin requests
- Environment variables for sensitive data

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB service is running
- Check MONGODB_URI in .env file
- Verify connection string format for Atlas

### API Not Responding
- Check if server is running (port 5000)
- Verify .env configuration
- Check browser console for errors
- Inspect Network tab in DevTools

### Login Issues
- Clear browser localStorage and reload
- Ensure user is registered first
- Check email/password are correct
- Verify JWT_SECRET in .env

### Lead Not Appearing
- Ensure you're logged in with valid token
- Try clicking "Refresh" button
- Check browser console for API errors
- Verify MongoDB is running

## 📚 Future Enhancements

- [ ] Email notifications for follow-ups
- [ ] Lead pipeline visualization
- [ ] Sales analytics dashboard
- [ ] Export leads to CSV
- [ ] User roles and permissions
- [ ] Team collaboration features
- [ ] Mobile app with React Native
- [ ] Advanced reporting

## 📝 Example Usage

### Creating a Lead via API
```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "source": "website",
    "company": "Acme Corp",
    "budget": 5000,
    "message": "Interested in our services"
  }'
```

### Getting All Leads with Auth
```bash
curl -X GET http://localhost:5000/api/leads \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 📄 License

MIT License - Feel free to use this project for personal and commercial purposes.

## 👥 Support

For issues, questions, or suggestions, please create an issue in the project repository.

---

**Built with ❤️ for CRM Lead Management**
