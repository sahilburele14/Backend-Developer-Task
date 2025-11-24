Task Management RESTful API
A complete RESTful API built with Node.js and Express.js for managing tasks with CRUD operations, authentication, pagination, sorting, and filtering.

Features
✅ Full CRUD operations (Create, Read, Update, Delete)
✅ Input validation
✅ Authentication & Authorization
✅ Pagination support
✅ Sorting capabilities
✅ Filtering options
✅ Comprehensive error handling
✅ Proper HTTP status codes
✅ In-memory data storage

Prerequisites
Node.js (v14 or higher)

npm or yarn

Installation
Install dependencies:

bash
npm install
Start the server:

bash
npm start
The server will run on http://localhost:3000

Authentication
Some endpoints require authentication. First, login to get your token:

Login
bash
POST /login
Request Body:

json
{
  "username": "admin",
  "password": "admin123"
}
Response:

json
{
  "message": "Login successful",
  "token": "secret-token-12345",
  "username": "admin"
}
Use this token in the Authorization header for protected endpoints:

text
Authorization: secret-token-12345
API Endpoints
1. Get All Tasks
bash
GET /tasks
Query Parameters:

page (optional): Page number (default: 1)

limit (optional): Items per page (default: 10)

sortBy (optional): Sort by field (id, title, status, priority, createdAt)

order (optional): Sort order (asc, desc)

status (optional): Filter by status (pending, in-progress, completed)

priority (optional): Filter by priority (low, medium, high)

search (optional): Search in title and description

Example Request:

bash
curl http://localhost:3000/tasks?page=1&limit=5&sortBy=priority&order=desc&status=pending
Response (200 OK):

json
{
  "success": true,
  "count": 2,
  "total": 2,
  "page": 1,
  "totalPages": 1,
  "data": [
    {
      "id": 1,
      "title": "Complete project documentation",
      "description": "Write comprehensive API documentation",
       "status": "pending",
      "priority": "high",
      "createdAt": "2025-11-24T14:52:00.000Z",
      "updatedAt": "2025-11-24T14:52:00.000Z"
    }
  ]
}
2. Get Task by ID
bash
GET /tasks/:id
Example Request:

bash
curl http://localhost:3000/tasks/1
Response (200 OK):

json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "status": "pending",
    "priority": "high",
    "createdAt": "2025-11-24T14:52:00.000Z",
    "updatedAt": "2025-11-24T14:52:00.000Z"
  }
}
Response (404 Not Found):

json
{
  "error": "Task not found",
  "message": "Task with ID 999 does not exist"
}
3. Create a New Task (Protected)
bash
POST /tasks
Headers:

text
Authorization: secret-token-12345
Content-Type: application/json
Request Body:

json
{
  "title": "Complete assignment",
  "description": "Finish the RESTful API assignment",
  "status": "in-progress",
  "priority": "high"
}
Example Request:

bash
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: secret-token-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete assignment",
    "description": "Finish the RESTful API assignment",
    "status": "in-progress",
    "priority": "high"
  }'
Response (201 Created):

json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 1,
    "title": "Complete assignment",
    "description": "Finish the RESTful API assignment",
    "status": "in-progress",
    "priority": "high",
    "createdAt": "2025-11-24T14:52:00.000Z",
    "updatedAt": "2025-11-24T14:52:00.000Z"
  }
}
Response (400 Bad Request):

json
{
  "error": "Validation failed",
  "message": "Title is required and cannot be empty"
}
Response (401 Unauthorized):

json
{
  "error": "Authentication required",
  "message": "Please provide authorization token in headers"
}
4. Update a Task (Protected)
bash
PUT /tasks/:id
Headers:

text
Authorization: secret-token-12345
Content-Type: application/json
Request Body:

json
{
  "title": "Updated task title",
  "description": "Updated task description",
  "status": "completed",
  "priority": "low"
}
Example Request:

bash
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Authorization: secret-token-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated task title",
    "description": "Updated task description",
    "status": "completed",
    "priority": "low"
  }'
Response (200 OK):

json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": 1,
    "title": "Updated task title",
    "description": "Updated task description",
    "status": "completed",
    "priority": "low",
    "createdAt": "2025-11-24T14:52:00.000Z",
    "updatedAt": "2025-11-24T14:52:30.000Z"
  }
}
5. Delete a Task (Protected)
bash
DELETE /tasks/:id
Headers:

text
Authorization: secret-token-12345
Example Request:

bash
curl -X DELETE http://localhost:3000/tasks/1 \
  -H "Authorization: secret-token-12345"
Response (200 OK):

json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {
    "id": 1,
    "title": "Deleted task",
    "description": "This task was deleted",
    "status": "completed",
    "priority": "low",
    "createdAt": "2025-11-24T14:52:00.000Z",
    "updatedAt": "2025-11-24T14:52:30.000Z"
  }
}
HTTP Status Codes
200 OK: Request successful

201 Created: Resource created successfully

400 Bad Request: Invalid request data

401 Unauthorized: Authentication required

403 Forbidden: Invalid authentication token

404 Not Found: Resource not found

500 Internal Server Error: Server error

Testing with Postman
Import the API into Postman

Create a new request collection

Set the base URL: http://localhost:3000

For protected endpoints, add header: Authorization: secret-token-12345

Testing with cURL
Example Test Flow:
Login:

bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
Create a task:

bash
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: secret-token-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "First Task",
    "description": "This is my first task",
    "status": "pending",
    "priority": "high"
  }'
Get all tasks:

bash
curl http://localhost:3000/tasks
Get specific task:

bash
curl http://localhost:3000/tasks/1
Update task:

bash
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Authorization: secret-token-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated First Task",
    "description": "Updated description",
    "status": "completed",
    "priority": "medium"
  }'
Delete task:

bash
curl -X DELETE http://localhost:3000/tasks/1 \
  -H "Authorization: secret-token-12345"
Error Handling
All errors return a consistent format:

json
{
  "error": "Error type",
  "message": "Detailed error message"
}
Data Model
Task Object
javascript
{
  id: Number,           // Auto-generated unique identifier
  title: String,        // Required, non-empty
  description: String,  // Required, non-empty
  status: String,       // 'pending', 'in-progress', 'completed'
  priority: String,     // 'low', 'medium', 'high'
  createdAt: String,    // ISO timestamp
  updatedAt: String     // ISO timestamp
}
Project Structure
text
task-api/
│
├── server.js           # Main application file
├── package.json        # Dependencies and scripts
├── README.md          # API documentation
└── test-api.js        # Automated test file
Advanced Features
Pagination Example
bash
curl "http://localhost:3000/tasks?page=2&limit=5"
Sorting Example
bash
curl "http://localhost:3000/tasks?sortBy=priority&order=desc"
Filtering Example
bash
curl "http://localhost:3000/tasks?status=pending&priority=high"
Search Example
bash
curl "http://localhost:3000/tasks?search=documentation"
Combined Query
bash
curl "http://localhost:3000/tasks?page=1&limit=10&sortBy=createdAt&order=desc&status=pending&search=project"
Security Notes
⚠️ For Production Use:

Replace simple token authentication with JWT

Use environment variables for sensitive data

Implement rate limiting

Add HTTPS

Use a proper database

Add input sanitization

Implement CORS properly

Add request logging

License
ISC

Author
Task Management API v1.0.0