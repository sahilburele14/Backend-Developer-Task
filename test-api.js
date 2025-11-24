const http = require('http');

// Configuration
const BASE_URL = 'localhost';
const PORT = 3000;
const TOKEN = 'secret-token-12345';

// Test results
let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

// Helper function to make HTTP requests
function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: BASE_URL,
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';

      res.on('data', (chunk) => {
        body += chunk;
      });

      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: body ? JSON.parse(body) : null
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: body
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Test assertion function
function assert(condition, testName) {
  testsRun++;
  if (condition) {
    testsPassed++;
    console.log(`✓ PASS: ${testName}`);
  } else {
    testsFailed++;
    console.log(`✗ FAIL: ${testName}`);
  }
}

// Test functions
async function runTests() {
  console.log('\n========================================');
  console.log('   TASK API AUTOMATED TEST SUITE');
  console.log('========================================\n');

  try {
    // Test 1: Root endpoint
    console.log('Test 1: GET / (Root endpoint)');
    const rootRes = await makeRequest('GET', '/');
    assert(rootRes.statusCode === 200, 'Root endpoint returns 200');
    assert(rootRes.body.message === 'Task Management API', 'Root endpoint returns correct message');
    console.log('');

    // Test 2: Login
    console.log('Test 2: POST /login (Authentication)');
    const loginRes = await makeRequest('POST', '/login', {
      username: 'admin',
      password: 'admin123'
    });
    assert(loginRes.statusCode === 200, 'Login returns 200');
    assert(loginRes.body.token === TOKEN, 'Login returns valid token');
    console.log('');

    // Test 3: Create task without authentication (should fail)
    console.log('Test 3: POST /tasks without auth (Should fail)');
    const noAuthRes = await makeRequest('POST', '/tasks', {
      title: 'Test Task',
      description: 'This should fail'
    });
    assert(noAuthRes.statusCode === 401, 'Creating task without auth returns 401');
    console.log('');

    // Test 4: Create task with authentication
    console.log('Test 4: POST /tasks (Create first task)');
    const createRes1 = await makeRequest('POST', '/tasks', {
      title: 'Complete Assignment',
      description: 'Build RESTful API with Node.js',
      status: 'in-progress',
      priority: 'high'
    }, { Authorization: TOKEN });
    assert(createRes1.statusCode === 201, 'Create task returns 201');
    assert(createRes1.body.data.id === 1, 'First task has ID 1');
    assert(createRes1.body.data.title === 'Complete Assignment', 'Task title matches');
    console.log('');

    // Test 5: Create second task
    console.log('Test 5: POST /tasks (Create second task)');
    const createRes2 = await makeRequest('POST', '/tasks', {
      title: 'Write Documentation',
      description: 'Create comprehensive API documentation',
      status: 'pending',
      priority: 'medium'
    }, { Authorization: TOKEN });
    assert(createRes2.statusCode === 201, 'Create second task returns 201');
    assert(createRes2.body.data.id === 2, 'Second task has ID 2');
    console.log('');

    // Test 6: Create third task
    console.log('Test 6: POST /tasks (Create third task)');
    const createRes3 = await makeRequest('POST', '/tasks', {
      title: 'Test API',
      description: 'Test all endpoints thoroughly',
      status: 'completed',
      priority: 'high'
    }, { Authorization: TOKEN });
    assert(createRes3.statusCode === 201, 'Create third task returns 201');
    console.log('');

    // Test 7: Create task with missing title (validation)
    console.log('Test 7: POST /tasks with missing title (Validation)');
    const validationRes = await makeRequest('POST', '/tasks', {
      description: 'Missing title'
    }, { Authorization: TOKEN });
    assert(validationRes.statusCode === 400, 'Missing title returns 400');
    console.log('');

    // Test 8: Get all tasks
    console.log('Test 8: GET /tasks (Get all tasks)');
    const getAllRes = await makeRequest('GET', '/tasks');
    assert(getAllRes.statusCode === 200, 'Get all tasks returns 200');
    assert(getAllRes.body.total === 3, 'Total tasks count is 3');
    assert(getAllRes.body.data.length === 3, 'Returns 3 tasks');
    console.log('');

    // Test 9: Get tasks with pagination
    console.log('Test 9: GET /tasks?page=1&limit=2 (Pagination)');
    const paginationRes = await makeRequest('GET', '/tasks?page=1&limit=2');
    assert(paginationRes.statusCode === 200, 'Pagination returns 200');
    assert(paginationRes.body.count === 2, 'Returns 2 tasks per page');
    assert(paginationRes.body.page === 1, 'Returns correct page number');
    console.log('');

    // Test 10: Get tasks with sorting
    console.log('Test 10: GET /tasks?sortBy=priority&order=desc (Sorting)');
    const sortRes = await makeRequest('GET', '/tasks?sortBy=priority&order=desc');
    assert(sortRes.statusCode === 200, 'Sorting returns 200');
    console.log('');

    // Test 11: Get tasks with filtering
    console.log('Test 11: GET /tasks?status=pending (Filtering)');
    const filterRes = await makeRequest('GET', '/tasks?status=pending');
    assert(filterRes.statusCode === 200, 'Filtering returns 200');
    assert(filterRes.body.total === 1, 'Filter returns 1 pending task');
    console.log('');

    // Test 12: Get tasks with search
    console.log('Test 12: GET /tasks?search=documentation (Search)');
    const searchRes = await makeRequest('GET', '/tasks?search=documentation');
    assert(searchRes.statusCode === 200, 'Search returns 200');
    assert(searchRes.body.total >= 1, 'Search finds at least 1 task');
    console.log('');

    // Test 13: Get specific task by ID
    console.log('Test 13: GET /tasks/1 (Get specific task)');
    const getOneRes = await makeRequest('GET', '/tasks/1');
    assert(getOneRes.statusCode === 200, 'Get task by ID returns 200');
    assert(getOneRes.body.data.id === 1, 'Returns correct task');
    assert(getOneRes.body.data.title === 'Complete Assignment', 'Task details match');
    console.log('');

    // Test 14: Get non-existent task
    console.log('Test 14: GET /tasks/999 (Non-existent task)');
    const notFoundRes = await makeRequest('GET', '/tasks/999');
    assert(notFoundRes.statusCode === 404, 'Non-existent task returns 404');
    console.log('');

    // Test 15: Update task
    console.log('Test 15: PUT /tasks/1 (Update task)');
    const updateRes = await makeRequest('PUT', '/tasks/1', {
      title: 'Complete Assignment - Updated',
      description: 'Build RESTful API with Node.js - Updated',
      status: 'completed',
      priority: 'high'
    }, { Authorization: TOKEN });
    assert(updateRes.statusCode === 200, 'Update task returns 200');
    assert(updateRes.body.data.title === 'Complete Assignment - Updated', 'Task title updated');
    assert(updateRes.body.data.status === 'completed', 'Task status updated');
    console.log('');

    // Test 16: Update task without authentication
    console.log('Test 16: PUT /tasks/1 without auth (Should fail)');
    const updateNoAuthRes = await makeRequest('PUT', '/tasks/1', {
      title: 'Should not update',
      description: 'Should not update'
    });
    assert(updateNoAuthRes.statusCode === 401, 'Update without auth returns 401');
    console.log('');

    // Test 17: Delete task without authentication
    console.log('Test 17: DELETE /tasks/2 without auth (Should fail)');
    const deleteNoAuthRes = await makeRequest('DELETE', '/tasks/2');
    assert(deleteNoAuthRes.statusCode === 401, 'Delete without auth returns 401');
    console.log('');

    // Test 18: Delete task
    console.log('Test 18: DELETE /tasks/2 (Delete task)');
    const deleteRes = await makeRequest('DELETE', '/tasks/2', null, { Authorization: TOKEN });
    assert(deleteRes.statusCode === 200, 'Delete task returns 200');
    assert(deleteRes.body.data.id === 2, 'Deleted correct task');
    console.log('');

    // Test 19: Verify task is deleted
    console.log('Test 19: GET /tasks/2 (Verify deletion)');
    const verifyDeleteRes = await makeRequest('GET', '/tasks/2');
    assert(verifyDeleteRes.statusCode === 404, 'Deleted task returns 404');
    console.log('');

    // Test 20: Get remaining tasks
    console.log('Test 20: GET /tasks (Verify remaining tasks)');
    const remainingRes = await makeRequest('GET', '/tasks');
    assert(remainingRes.statusCode === 200, 'Get remaining tasks returns 200');
    assert(remainingRes.body.total === 2, 'Two tasks remain after deletion');
    console.log('');

  } catch (error) {
    console.error('\n✗ Test suite error:', error.message);
  }

  // Print summary
  console.log('========================================');
  console.log('           TEST SUMMARY');
  console.log('========================================');
  console.log(`Total Tests: ${testsRun}`);
  console.log(`Passed: ${testsPassed} ✓`);
  console.log(`Failed: ${testsFailed} ✗`);
  console.log(`Success Rate: ${((testsPassed / testsRun) * 100).toFixed(2)}%`);
  console.log('========================================\n');

  process.exit(testsFailed > 0 ? 1 : 0);
}

// Wait for server to be ready
console.log('\nWaiting for server to be ready...');
setTimeout(() => {
  runTests();
}, 2000);