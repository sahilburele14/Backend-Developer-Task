const express = require('express');
const app = express();

// Middleware
app.use(express.json());

// In-memory storage for tasks
let tasks = [];
let nextId = 1;

// Simple authentication middleware
const users = [
  { username: 'admin', password: 'admin123', token: 'secret-token-12345' }
];

// Authentication middleware
const authenticate = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'Please provide authorization token in headers'
    });
  }

  const user = users.find(u => u.token === token);
  if (!user) {
    return res.status(403).json({ 
      error: 'Invalid token',
      message: 'The provided token is not valid'
    });
  }

  req.user = user;
  next();
};

// Validation middleware for task creation/update
const validateTask = (req, res, next) => {
  const { title, description } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ 
      error: 'Validation failed',
      message: 'Title is required and cannot be empty'
    });
  }

  if (!description || description.trim() === '') {
    return res.status(400).json({ 
      error: 'Validation failed',
      message: 'Description is required and cannot be empty'
    });
  }

  next();
};

// Error handling wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Routes

// POST /login - Get authentication token
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ 
      error: 'Invalid credentials',
      message: 'Username or password is incorrect'
    });
  }

  res.json({ 
    message: 'Login successful',
    token: user.token,
    username: user.username
  });
});
// GET /tasks - Retrieve all tasks with pagination, sorting, and filtering
app.get('/tasks', asyncHandler((req, res) => {
  try {
    let result = [...tasks];

    // Filtering
    const { status, priority, search } = req.query;

    if (status) {
      result = result.filter(task => 
        task.status.toLowerCase() === status.toLowerCase()
      );
    }

    if (priority) {
      result = result.filter(task => 
        task.priority.toLowerCase() === priority.toLowerCase()
      );
    }

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(task => 
        task.title.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower)
      );
    }

    // Sorting
    const { sortBy = 'id', order = 'asc' } = req.query;
    result.sort((a, b) => {
      let comparison = 0;

      if (sortBy === 'id' || sortBy === 'priority') {
        comparison = a[sortBy] - b[sortBy];
      } else {
        comparison = String(a[sortBy]).localeCompare(String(b[sortBy]));
      }

      return order === 'desc' ? -comparison : comparison;
    });

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const paginatedResults = result.slice(startIndex, endIndex);

    res.json({
      success: true,
      count: paginatedResults.length,
      total: result.length,
      page,
      totalPages: Math.ceil(result.length / limit),
      data: paginatedResults
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
}));

// GET /tasks/:id - Retrieve a specific task by ID
app.get('/tasks/:id', asyncHandler((req, res) => {
  try {
    const taskId = parseInt(req.params.id);

    if (isNaN(taskId)) {
      return res.status(400).json({ 
        error: 'Invalid ID',
        message: 'Task ID must be a number'
      });
    }

    const task = tasks.find(t => t.id === taskId);

    if (!task) {
      return res.status(404).json({ 
        error: 'Task not found',
        message: `Task with ID ${taskId} does not exist`
      });
    }

    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
}));

// POST /tasks - Create a new task (protected)
app.post('/tasks', authenticate, validateTask, asyncHandler((req, res) => {
  try {
    const { title, description, status = 'pending', priority = 'medium' } = req.body;

    const newTask = {
      id: nextId++,
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tasks.push(newTask);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: newTask
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
}));

// PUT /tasks/:id - Update an existing task (protected)
app.put('/tasks/:id', authenticate, validateTask, asyncHandler((req, res) => {
  try {
    const taskId = parseInt(req.params.id);

    if (isNaN(taskId)) {
      return res.status(400).json({ 
        error: 'Invalid ID',
        message: 'Task ID must be a number'
      });
    }

    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      return res.status(404).json({ 
        error: 'Task not found',
        message: `Task with ID ${taskId} does not exist`
      });
    }

    const { title, description, status, priority } = req.body;

    tasks[taskIndex] = {
      ...tasks[taskIndex],
      title: title.trim(),
      description: description.trim(),
      status: status || tasks[taskIndex].status,
      priority: priority || tasks[taskIndex].priority,
      updatedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      message: 'Task updated successfully',
      data: tasks[taskIndex]
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
}));

// DELETE /tasks/:id - Delete a task (protected)
app.delete('/tasks/:id', authenticate, asyncHandler((req, res) => {
  try {
    const taskId = parseInt(req.params.id);

    if (isNaN(taskId)) {
      return res.status(400).json({ 
        error: 'Invalid ID',
        message: 'Task ID must be a number'
      });
    }

    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      return res.status(404).json({ 
        error: 'Task not found',
        message: `Task with ID ${taskId} does not exist`
      });
    }

    const deletedTask = tasks.splice(taskIndex, 1)[0];

    res.json({
      success: true,
      message: 'Task deleted successfully',
      data: deletedTask
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
}));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Task Management API',
    version: '1.0.0',
    endpoints: {
      'POST /login': 'Get authentication token',
      'GET /tasks': 'Retrieve all tasks (with pagination, sorting, filtering)',
      'GET /tasks/:id': 'Retrieve a specific task',
      'POST /tasks': 'Create a new task (requires authentication)',
      'PUT /tasks/:id': 'Update a task (requires authentication)',
      'DELETE /tasks/:id': 'Delete a task (requires authentication)'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not found',
    message: 'The requested endpoint does not exist'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message || 'Something went wrong'
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n✓ Server is running on port ${PORT}`);
  console.log(`✓ API URL: http://localhost:${PORT}`);
  console.log(`\n📖 Test credentials:`);
  console.log(`   Username: admin`);
  console.log(`   Password: admin123`);
  console.log(`   Token: secret-token-12345\n`);
});

module.exports = app;