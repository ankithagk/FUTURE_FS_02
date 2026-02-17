# API Testing Guide

This file contains sample requests to test all API endpoints.

## Base URL
```
http://localhost:5000/api
```

## Authentication Endpoints

### Register New Admin
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

### Get Current User
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Lead Endpoints

### Create Lead
```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "+1234567890",
    "source": "website",
    "company": "Tech Corp",
    "budget": 10000,
    "message": "Inquiry about your services"
  }'
```

### Get All Leads
```bash
curl -X GET http://localhost:5000/api/leads \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get All Leads with Filters
```bash
# Filter by status
curl -X GET "http://localhost:5000/api/leads?status=new" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Filter by source
curl -X GET "http://localhost:5000/api/leads?source=website" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Search by name, email, or phone
curl -X GET "http://localhost:5000/api/leads?search=jane" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Single Lead
```bash
curl -X GET http://localhost:5000/api/leads/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Update Lead
```bash
curl -X PUT http://localhost:5000/api/leads/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "status": "contacted",
    "message": "Follow up call scheduled for next week"
  }'
```

### Delete Lead
```bash
curl -X DELETE http://localhost:5000/api/leads/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Notes Endpoints

### Add Note to Lead
```bash
curl -X POST http://localhost:5000/api/leads/507f1f77bcf86cd799439011/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "content": "Client expressed interest in premium plan. Schedule callback for tomorrow."
  }'
```

## Follow-ups Endpoints

### Add Follow-up
```bash
curl -X POST http://localhost:5000/api/leads/507f1f77bcf86cd799439011/followups \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "date": "2024-02-20T10:00:00",
    "description": "Call to discuss pricing and features"
  }'
```

### Update Follow-up Status
```bash
curl -X PUT http://localhost:5000/api/leads/507f1f77bcf86cd799439011/followups/507f1f77bcf86cd799439012 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "completed": true
  }'
```

## Using Postman

1. Import the endpoints into Postman
2. Set the base URL as an environment variable: `{{baseUrl}}`
3. Set your JWT token as an environment variable: `{{token}}`
4. Use the Bearer token in Authorization tab for protected routes

### Postman Collection Format

```json
{
  "info": {
    "name": "CRM Lead Management API",
    "description": "API for managing leads"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:5000/api"
    },
    {
      "key": "token",
      "value": ""
    }
  ]
}
```

## Expected Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `404` - Not Found
- `500` - Server Error

## Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

## Notes

- Always include `Authorization: Bearer TOKEN` header for protected routes
- Replace `YOUR_TOKEN_HERE` with actual JWT token from login response
- Replace ID placeholders with real MongoDB ObjectIds
- All timestamps are in ISO 8601 format
- Dates for follow-ups should be in ISO 8601 format (YYYY-MM-DDTHH:MM:SS)
