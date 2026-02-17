# Deployment & GitHub Upload Guide

## 📦 Preparing Your Project

### 1. Initialize Git Repository

If this is a new project directory:

```bash
cd c:\Users\HP\OneDrive\Desktop\task2
git init
```

### 2. Configure Git User (First time only)

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### 3. Add All Files to Git

```bash
git add .
```

This will stage all files except those in `.gitignore`

### 4. Create Initial Commit

```bash
git commit -m "Initial commit: CRM Lead Management System"
```

## 🚀 Uploading to GitHub

### Method 1: Create Repository on GitHub First

1. Go to https://github.com/new
2. Fill in repository details:
   - **Repository name**: `crm-lead-management` (or your choice)
   - **Description**: "Client Lead Management System (Mini CRM)"
   - **Public/Private**: Choose your preference
   - **Initialize with README**: Uncheck (we already have one)
   - **Add .gitignore**: Select Node
3. Click "Create repository"
4. Follow the commands GitHub shows:

```bash
git remote add origin https://github.com/YOUR_USERNAME/crm-lead-management.git
git branch -M main
git push -u origin main
```

### Method 2: Command Line Quick Start

```bash
# Navigate to project directory
cd task2

# Initialize git
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit: CRM Lead Management System"

# Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/crm-lead-management.git

# Create main branch and push
git branch -M main
git push -u origin main
```

## 📝 GitHub Repository Setup

### Update README.md

After uploading, customize your GitHub repo:

1. **Add badges to README.md:**
```markdown
![Node.js](https://img.shields.io/badge/Node.js-v14+-green)
![MongoDB](https://img.shields.io/badge/MongoDB-4.0+-green)
![License](https://img.shields.io/badge/License-MIT-blue)
```

2. **Add screenshots section:**
```markdown
## 📸 Screenshots

### Login Page
![Login Screenshot](screenshots/login.png)

### Dashboard
![Dashboard Screenshot](screenshots/dashboard.png)

### Lead Details
![Lead Details Screenshot](screenshots/lead-details.png)
```

3. **Add installation instructions link:**
```markdown
👉 [Quick Start Guide](QUICK_START.md) - Get running in 5 minutes
👉 [Full Documentation](README.md) - Complete guide
👉 [API Testing](API_TESTING.md) - API endpoint examples
👉 [Environment Setup](ENV_SETUP.md) - Configuration guide
```

### Create Screenshots Directory

```bash
mkdir screenshots
```

Then add screenshots:
1. Login page
2. Dashboard/Leads list
3. Lead details modal
4. Notes section
5. Follow-ups section

Place them in `screenshots/` folder.

## 🔐 Environment Variables for GitHub

**IMPORTANT: Never commit `.env` file!**

It's already in `.gitignore`, but ensure:

1. Never upload sensitive data
2. Document required env variables in README
3. Provide `.env.example`:

Create `.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crm-leads
JWT_SECRET=change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

Add to `.gitignore` (already there):
```
.env
.env.local
.env.*.local
```

## 📋 GitHub Repository Best Practices

### 1. Add Topics/Tags

In GitHub repo settings, add topics:
- `crm`
- `lead-management`
- `nodejs`
- `express`
- `mongodb`
- `jwt-authentication`

### 2. Create GitHub Issues

Set up issue templates for:
- Bug reports
- Feature requests
- Documentation improvements

### 3. Add Contributing Guidelines

Create `CONTRIBUTING.md`:
```markdown
# Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request
```

### 4. Setup GitHub Actions (CI/CD)

Create `.github/workflows/node.js.yml`:
```yaml
name: Node.js CI

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [14.x, 16.x]
    steps:
      - uses: actions/checkout@v2
      - name: Use Node.js
        uses: actions/setup-node@v2
        with:
          node-version: ${{ matrix.node-version }}
      - run: npm ci
      - run: npm run build --if-present
```

## 🌐 Deployment Services

### 1. Heroku Deployment

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set MONGODB_URI=your_atlas_uri
heroku config:set JWT_SECRET=your_secret

# Deploy
git push heroku main
```

### 2. Vercel Deployment

Not ideal for Node.js backend, but works with serverless functions.

### 3. Railway Deployment

```bash
# Install Railway CLI
npm i -g railway

# Login and deploy
railway login
railway up
```

### 4. Render Deployment

1. Go to https://render.com
2. Connect GitHub repository
3. Select Node environment
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables
7. Deploy

### 5. DigitalOcean Deployment

1. Create Droplet (Ubuntu 20.04)
2. SSH into server
3. Install Node.js and MongoDB
4. Clone repository
5. Install dependencies
6. Use PM2 for process management:

```bash
npm install -g pm2
pm2 start server.js --name "crm-api"
pm2 save
pm2 startup
```

## 📊 Git Workflow

### Regular Updates

```bash
# Before starting work
git pull origin main

# Make changes, then:
git status                    # See what changed
git add .                     # Stage all changes
git commit -m "Description"   # Commit changes
git push origin main          # Push to GitHub
```

### Feature Branching

```bash
# Create new feature branch
git checkout -b feature/add-notifications

# Make changes and commit
git add .
git commit -m "Add email notifications"

# Push feature branch
git push origin feature/add-notifications

# Create Pull Request on GitHub
# After review, merge to main
```

## 🐛 Common Git Issues

### Forgot to add .env to .gitignore

```bash
# If .env was already committed
git rm --cached .env
git add .gitignore
git commit -m "Remove .env from tracking"
git push
```

### Accidentally pushed sensitive data

```bash
# Remove from git history
git filter-branch --tree-filter 'rm -f .env' HEAD
git push origin main --force
```

### Fix last commit message

```bash
git commit --amend -m "New message"
git push origin main --force
```

### View commit history

```bash
git log --oneline
git log --graph --oneline --all
```

## 📚 Additional Resources

- [GitHub Getting Started](https://docs.github.com/en/get-started)
- [Git Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [Heroku Deployment](https://devcenter.heroku.com/)
- [Railway.app](https://railway.app/)

## ✨ Final Checklist

- [ ] Project initialized with `git init`
- [ ] All files committed
- [ ] Repository created on GitHub
- [ ] Remote added: `git remote add origin ...`
- [ ] Pushed to GitHub: `git push -u origin main`
- [ ] `.env` file is in `.gitignore`
- [ ] `.env.example` created with template variables
- [ ] README.md updated with GitHub badges
- [ ] Repository description added
- [ ] Topics added to repository
- [ ] License file added (MIT)
- [ ] Screenshots uploaded to `screenshots/` folder
- [ ] Deployment guide completed

## 🎉 You're Ready!

Your project is now on GitHub and ready for:
- Sharing with others
- Collaborating with team members
- Deploying to production
- Contributing to open source

---

**Share your project and build amazing things! 🚀**
