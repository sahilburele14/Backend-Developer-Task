# Quick Start Guide

## Setup Instructions

### Step 1: Install Node.js
Make sure you have Node.js installed (v14 or higher).
Check version: `node --version`

### Step 2: Install Dependencies
Open terminal in the project directory and run:
```bash
npm install
```

This will install:
- express (Web framework)
- dotenv (Environment variables)
- jsonwebtoken (Authentication)

### Step 3: Start the Server
```bash
npm start
```

You should see:
```
✓ Server is running on port 3000
✓ API URL: http://localhost:3000

📖 Test credentials:
   Username: admin
   Password: admin123
   Token: secret-token-12345
```

### Step 4: Test the API

#### Option 1: Using cURL (Command Line)

1. **Login to get token:**
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

2. **Create a task:**
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: secret-token-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Task",
    "description": "Testing the API",
    "status": "pending",
    "priority": "high"
  }'
```

3. **Get all tasks:**
```bash
curl http://localhost:3000/tasks
```

4. **Get specific task:**
```bash
curl http://localhost:3000/tasks/1
```

5. **Update a task:**
```bash
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Authorization: secret-token-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Task",
    "description": "This task is updated",
    "status": "completed",
    "priority": "medium"
  }'
```

6. **Delete a task:**
```bash
curl -X DELETE http://localhost:3000/tasks/1 \
  -H "Authorization: secret-token-12345"
```

#### Option 2: Using Postman

1. Open Postman
2. Import the collection: `Task-API-Postman-Collection.json`
3. All endpoints will be pre-configured
4. Start testing!

#### Option 3: Run Automated Tests

In a new terminal (while server is running):
```bash
node test-api.js
```

This will run 20 automated tests covering all functionality.

## API Endpoints Summary

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | /login | No | Get authentication token |
| GET | /tasks | No | Get all tasks (supports pagination, sorting, filtering) |
| GET | /tasks/:id | No | Get specific task by ID |
| POST | /tasks | Yes | Create a new task |
| PUT | /tasks/:id | Yes | Update a task |
| DELETE | /tasks/:id | Yes | Delete a task |

## Authentication

For protected endpoints, include the token in headers:
```
Authorization: secret-token-12345
```

## Common Query Parameters

### Pagination
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

Example: `/tasks?page=2&limit=5`

### Sorting
- `sortBy`: Field to sort by (id, title, status, priority, createdAt)
- `order`: Sort order (asc, desc)

Example: `/tasks?sortBy=priority&order=desc`

### Filtering
- `status`: Filter by status (pending, in-progress, completed)
- `priority`: Filter by priority (low, medium, high)
- `search`: Search in title and description

Example: `/tasks?status=pending&priority=high&search=documentation`

## Troubleshooting

### Port Already in Use
If port 3000 is busy, set a different port:
```bash
PORT=4000 node server.js
```

### Cannot Find Module
Run `npm install` to install dependencies.

### Authentication Fails
Make sure to include the authorization header exactly:
```
Authorization: secret-token-12345
```

## Project Files

- **server.js**: Main API application
- **package.json**: Project dependencies and scripts
- **README.md**: Complete API documentation
- **test-api.js**: Automated test suite
- **Quick-Start-Guide.md**: This guide
- **Task-API-Postman-Collection.json**: Postman collection for testing
- **.gitignore**: Git ignore rules

## Next Steps

1. ✅ Start the server
2. ✅ Test login endpoint
3. ✅ Create some tasks
4. ✅ Try pagination, sorting, and filtering
5. ✅ Run the automated test suite
6. ✅ Explore all endpoints

## Support

For detailed API documentation, see README.md

Happy testing! 🚀
