# Environment Setup Guide

## Default .env Configuration

The `.env` file contains all environment variables needed to run the application.

### Current Configuration

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crm-leads
JWT_SECRET=your_secret_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

## Changing Configuration

### 1. Change Server Port

To run on a different port, edit `.env`:

```env
PORT=3000
```

Then start server:
```bash
npm start
```

### 2. Use MongoDB Atlas (Cloud Database)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a new cluster
4. Click "Connect" and copy connection string
5. Update `.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster-name.mongodb.net/crm-leads?retryWrites=true&w=majority
```

Replace:
- `username` - Your Atlas username
- `password` - Your Atlas password
- `cluster-name` - Your cluster name

### 3. Use Local MongoDB

1. Install MongoDB Community Edition from https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   - **Windows**: Run `mongod` from command prompt
   - **Mac**: `brew services start mongodb-community`
   - **Linux**: `sudo systemctl start mongod`

3. Default connection string:
```env
MONGODB_URI=mongodb://localhost:27017/crm-leads
```

### 4. Change JWT Secret

For production, use a strong secret:

```env
JWT_SECRET=your_very_long_random_secret_key_with_numbers_123_ABC_!@#
```

### 5. Change JWT Expiration

Token expiration time:

```env
JWT_EXPIRE=7d        # 7 days
JWT_EXPIRE=30d       # 30 days
JWT_EXPIRE=24h       # 24 hours
JWT_EXPIRE=7200000   # milliseconds
```

### 6. Environment Modes

```env
NODE_ENV=development  # Development with error details
NODE_ENV=production   # Production mode
```

## Environment Variables Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 5000 | Server port number |
| `MONGODB_URI` | mongodb://localhost:27017/crm-leads | Database connection string |
| `JWT_SECRET` | your_secret_key_change_this_in_production | JWT signing secret |
| `JWT_EXPIRE` | 7d | Token expiration time |
| `NODE_ENV` | development | Environment mode |

## Common Setup Scenarios

### Scenario 1: Local Development

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crm-leads
JWT_SECRET=dev_secret_key_123
NODE_ENV=development
```

1. Start MongoDB: `mongod`
2. Start server: `npm start`
3. Access: http://localhost:5000

### Scenario 2: Cloud Database (Atlas)

```env
PORT=5000
MONGODB_URI=mongodb+srv://myuser:mypassword@crm-cluster.mongodb.net/crm-leads?retryWrites=true&w=majority
JWT_SECRET=production_secret_key_xyz
NODE_ENV=production
```

### Scenario 3: Team Collaboration

```env
PORT=8000
MONGODB_URI=mongodb://shared-server:27017/crm-leads
JWT_SECRET=team_shared_secret
NODE_ENV=development
```

## MongoDB Connection String Guide

### Local MongoDB
```
mongodb://localhost:27017/crm-leads
```

### MongoDB Atlas
```
mongodb+srv://username:password@cluster.mongodb.net/database-name?retryWrites=true&w=majority
```

### MongoDB with Authentication
```
mongodb://username:password@localhost:27017/crm-leads
```

### MongoDB Replica Set
```
mongodb://user:pass@host1:27017,host2:27017,host3:27017/database?replicaSet=rs0
```

## Testing Environment Configuration

During testing, you might use:

```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/crm-leads-test
JWT_SECRET=test_secret_key
NODE_ENV=test
```

## Security Best Practices

1. **Never commit .env file to Git** (already in .gitignore)

2. **Use strong JWT_SECRET in production:**
   ```bash
   # Generate random secret
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Use MongoDB Atlas in production** (not local):
   - Better security
   - Automatic backups
   - Scaling capabilities

4. **Keep sensitive data in environment variables:**
   - Database credentials
   - API keys
   - JWT secrets
   - Not in code!

5. **Change JWT_SECRET for each deployment**

## Troubleshooting

### MongoDB Connection Errors

**Error**: "connect ECONNREFUSED 127.0.0.1:27017"
- Solution: Start MongoDB service first (`mongod`)

**Error**: "Invalid username/password" (Atlas)
- Solution: Verify username and password in connection string
- URL-encode special characters: `p@ss` → `p%40ss`

**Error**: "IP address not whitelisted" (Atlas)
- Solution: Add your IP address to Atlas IP Whitelist
- Or use 0.0.0.0/0 to allow all (dev only)

### Port Already in Use

**Error**: "EADDRINUSE: address already in use :::5000"
- Solution: Kill process on port 5000 or change PORT in .env

**Windows:**
```bash
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
lsof -i :5000
kill -9 <PID>
```

### JWT Token Issues

**Error**: "Not authorized to access this route"
- Solution: Ensure token is included in Authorization header
- Format: `Authorization: Bearer YOUR_TOKEN`

## Production Deployment

For production, update these variables:

```env
PORT=80
MONGODB_URI=mongodb+srv://prod_user:prod_pass@prod-cluster.mongodb.net/crm-leads
JWT_SECRET=long_random_production_secret_key
JWT_EXPIRE=7d
NODE_ENV=production
```

### Heroku Deployment Example

```bash
heroku config:set PORT=5000
heroku config:set MONGODB_URI=mongodb+srv://...
heroku config:set JWT_SECRET=your_secret_key
heroku config:set NODE_ENV=production
```

## Further Reading

- MongoDB Documentation: https://docs.mongodb.com/
- MongoDB Atlas: https://www.mongodb.com/cloud/atlas
- JWT: https://jwt.io/
- Environment Variables: https://en.wikipedia.org/wiki/Environment_variable

---

**Save and restart server after changing .env**
