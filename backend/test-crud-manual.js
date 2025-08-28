const request = require('supertest');
const { app } = require('./src/app');
const TestDataManager = require('./src/test/test-data-manager');

async function testStudentCRUD() {
  console.log('🧪 Testing Student CRUD Operations...\n');

  let testDataManager;
  let testData;

  try {
    // Initialize test data manager
    testDataManager = new TestDataManager();
    await testDataManager.setup();
    testData = testDataManager.getTestData();

    // Step 1: Login
    console.log('1. Logging in...');
    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: process.env.TEST_ADMIN_USERNAME || 'admin@school-admin.com',
        password: process.env.TEST_ADMIN_PASSWORD || '3OU4zn3q6Zh9',
        minimal: true // Use minimal response for testing
      });

    if (loginResponse.status !== 200) {
      console.error('❌ Login failed:', loginResponse.body);
      return;
    }

    console.log('🔍 Login response data:', JSON.stringify(loginResponse.body, null, 2));

    const cookies = loginResponse.headers['set-cookie'];
    
    // Filter out empty cookies and extract only the valid ones
    const validCookies = cookies.filter(cookie => {
      const [nameValue] = cookie.split(';');
      const [name, value] = nameValue.split('=');
      return value && value.trim() !== '';
    });
    
    const authCookies = validCookies.map(cookie => cookie.split(';')[0]).join('; ');
    const csrfCookie = validCookies.find(cookie => cookie.includes('csrfToken'));
    const csrfToken = csrfCookie ? csrfCookie.split('csrfToken=')[1].split(';')[0] : '';

    console.log('✅ Login successful\n');

    // Step 2: Test GET students (should be empty initially)
    console.log('2. Testing GET /api/v1/students...');
    const getStudentsResponse = await request(app)
      .get('/api/v1/students')
      .set('Cookie', authCookies)
      .set('X-CSRF-Token', csrfToken);

    console.log(`Status: ${getStudentsResponse.status}`);
    if (getStudentsResponse.status === 200) {
      console.log(`✅ Found ${getStudentsResponse.body.data.length} students\n`);
    } else {
      console.log('Response:', getStudentsResponse.body);
    }

    // Step 3: Test CREATE student with invalid class
    console.log('3. Testing CREATE with invalid class...');
    const invalidClassData = {
      name: `${testData.prefix}Invalid Class Test`,
      email: `${testData.prefix}invalid_class@school.com`,
      phone: '1234567890',
      gender: 'Male',
      dob: '2005-06-20',
      class: 'Non Existent Class', // This class doesn't exist
      section: testData.sections[0]?.name || 'Section A',
      roll: 1,
      fatherName: 'Test Father',
      fatherPhone: '0987654321',
      motherName: 'Test Mother',
      motherPhone: '1122334455',
      guardianName: 'Test Guardian',
      guardianPhone: '0987654321',
      relationOfGuardian: 'Father',
      currentAddress: '123 Test St',
      permanentAddress: '123 Test St',
      admissionDate: '2024-02-01'
    };

    const invalidClassResponse = await request(app)
      .post('/api/v1/students')
      .set('Cookie', authCookies)
      .set('X-CSRF-Token', csrfToken)
      .set('Content-Type', 'application/json')
      .send(invalidClassData);

    console.log(`Status: ${invalidClassResponse.status}`);
    console.log(`Error: ${invalidClassResponse.body.error}`);
    if (invalidClassResponse.status === 400 && invalidClassResponse.body.error.includes('Class')) {
      console.log('✅ Expected: Validation error for non-existent class\n');
    } else {
      console.log('❌ Unexpected response\n');
    }

    // Step 4: Test CREATE student with valid data
    console.log('4. Testing CREATE with valid data...');
    const validStudentData = {
      name: `${testData.prefix}Valid Test Student`,
      email: `${testData.prefix}valid_test@school.com`,
      phone: '1234567890',
      gender: 'Female',
      dob: '2005-06-20',
      class: testData.classes[0]?.name || 'Class 10',
      section: testData.sections[0]?.name || 'Section A',
      roll: 2,
      fatherName: 'Test Father',
      fatherPhone: '0987654321',
      motherName: 'Test Mother',
      motherPhone: '1122334455',
      guardianName: 'Test Guardian',
      guardianPhone: '0987654321',
      relationOfGuardian: 'Father',
      currentAddress: '123 Test St',
      permanentAddress: '123 Test St',
      admissionDate: '2024-02-01'
    };

    const createResponse = await request(app)
      .post('/api/v1/students')
      .set('Cookie', authCookies)
      .set('X-CSRF-Token', csrfToken)
      .set('Content-Type', 'application/json')
      .send(validStudentData);

    console.log(`Status: ${createResponse.status}`);
    console.log(`Message: ${createResponse.body.message}`);
    if (createResponse.status === 201) {
      console.log('✅ Student created successfully\n');
    } else {
      console.log('❌ Failed to create student:', createResponse.body);
      return;
    }

    // Step 5: Test GET students (should now have data)
    console.log('5. Testing GET /api/v1/students (should have data now)...');
    const getStudentsResponse2 = await request(app)
      .get('/api/v1/students')
      .set('Cookie', authCookies)
      .set('X-CSRF-Token', csrfToken);

    console.log(`Status: ${getStudentsResponse2.status}`);
    if (getStudentsResponse2.status === 200) {
      console.log(`✅ Found ${getStudentsResponse2.body.data.length} students\n`);
    } else {
      console.log('❌ Failed to get students:', getStudentsResponse2.body);
    }

    console.log('🎉 CRUD test completed!');

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  } finally {
    // Always cleanup test data
    if (testDataManager) {
      await testDataManager.cleanup();
    }
  }
}

// Run the test
testStudentCRUD().catch(console.error);
