const { processDBRequest } = require('../utils');

class TestDataManager {
  constructor() {
    this.createdData = {
      users: [],
      userProfiles: [],
      classes: [],
      sections: []
    };
    this.testPrefix = `test_${Date.now()}_`;
  }

  // Generate unique test identifiers
  generateUniqueId(prefix = '') {
    return `${this.testPrefix}${prefix}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Check if test data already exists
  async checkExistingTestData() {
    const queries = [
      "SELECT COUNT(*) as count FROM users WHERE email LIKE $1",
      "SELECT COUNT(*) as count FROM classes WHERE name LIKE $1", 
      "SELECT COUNT(*) as count FROM sections WHERE name LIKE $1"
    ];

    for (const query of queries) {
      const { rows } = await processDBRequest({
        query,
        queryParams: [`${this.testPrefix}%`]
      });
      
      if (rows[0].count > 0) {
        console.log(`⚠️  Found existing test data with prefix: ${this.testPrefix}`);
        // Generate new prefix to avoid conflicts
        this.testPrefix = `test_${Date.now()}_${Math.random().toString(36).substr(2, 5)}_`;
        break;
      }
    }
  }

  // Create test classes
  async createTestClasses() {
    const classNames = [
      `${this.testPrefix}Class 10`,
      `${this.testPrefix}Class 11`, 
      `${this.testPrefix}Class 12`
    ];

    for (const className of classNames) {
      // Check if class already exists
      const existingClass = await processDBRequest({
        query: "SELECT id FROM classes WHERE name = $1",
        queryParams: [className]
      });

      if (existingClass.rows.length === 0) {
        const { rows } = await processDBRequest({
          query: "INSERT INTO classes (name) VALUES ($1) RETURNING id, name",
          queryParams: [className]
        });
        
        this.createdData.classes.push({
          id: rows[0].id,
          name: rows[0].name
        });
        console.log(`✅ Created test class: ${className}`);
      } else {
        console.log(`ℹ️  Test class already exists: ${className}`);
      }
    }
  }

  // Create test sections
  async createTestSections() {
    const sectionNames = [
      `${this.testPrefix}Section A`,
      `${this.testPrefix}Section B`,
      `${this.testPrefix}Section C`
    ];

    for (const sectionName of sectionNames) {
      // Check if section already exists
      const existingSection = await processDBRequest({
        query: "SELECT id FROM sections WHERE name = $1",
        queryParams: [sectionName]
      });

      if (existingSection.rows.length === 0) {
        const { rows } = await processDBRequest({
          query: "INSERT INTO sections (name) VALUES ($1) RETURNING id, name",
          queryParams: [sectionName]
        });
        
        this.createdData.sections.push({
          id: rows[0].id,
          name: rows[0].name
        });
        console.log(`✅ Created test section: ${sectionName}`);
      } else {
        console.log(`ℹ️  Test section already exists: ${sectionName}`);
      }
    }
  }

  // Create test student
  async createTestStudent(studentData = {}) {
    const uniqueEmail = studentData.email || `${this.testPrefix}student_${Math.random().toString(36).substr(2, 9)}@test.com`;
    
    // Check if email already exists
    const existingUser = await processDBRequest({
      query: "SELECT id FROM users WHERE email = $1",
      queryParams: [uniqueEmail]
    });

    if (existingUser.rows.length > 0) {
      console.log(`⚠️  Email already exists: ${uniqueEmail}`);
      return null;
    }

    const defaultStudentData = {
      name: `${this.testPrefix}Test Student`,
      email: uniqueEmail,
      phone: '1234567890',
      gender: 'Male',
      dob: '2005-06-20',
      class: this.createdData.classes[0]?.name || 'Class 10',
      section: this.createdData.sections[0]?.name || 'Section A',
      roll: Math.floor(Math.random() * 1000) + 1,
      fatherName: 'Test Father',
      fatherPhone: '0987654321',
      motherName: 'Test Mother',
      motherPhone: '1122334455',
      guardianName: 'Test Guardian',
      guardianPhone: '0987654321',
      relationOfGuardian: 'Father',
      currentAddress: '123 Test St',
      permanentAddress: '123 Test St',
      admissionDate: '2024-02-01',
      ...studentData
    };

    try {
      const result = await processDBRequest({
        query: "SELECT * FROM student_add_update($1)",
        queryParams: [defaultStudentData]
      });

      if (result.rows[0].status) {
        const userId = result.rows[0].userId;
        this.createdData.users.push(userId);
        
        // Get user profile info
        const profile = await processDBRequest({
          query: "SELECT * FROM user_profiles WHERE user_id = $1",
          queryParams: [userId]
        });
        
        if (profile.rows.length > 0) {
          this.createdData.userProfiles.push(profile.rows[0].id);
        }

        console.log(`✅ Created test student: ${defaultStudentData.name} (ID: ${userId})`);
        return userId;
      } else {
        console.log(`❌ Failed to create test student: ${result.rows[0].message}`);
        return null;
      }
    } catch (error) {
      console.log(`❌ Error creating test student: ${error.message}`);
      return null;
    }
  }

  // Setup all test data
  async setup() {
    console.log('🧪 Setting up test data...');
    await this.checkExistingTestData();
    await this.createTestClasses();
    await this.createTestSections();
    console.log('✅ Test data setup complete');
  }

  // Cleanup all test data
  async cleanup() {
    console.log('🧹 Cleaning up test data...');
    
    // Delete test user profiles (use user_id, not id)
    for (const userId of this.createdData.users) {
      try {
        await processDBRequest({
          query: "DELETE FROM user_profiles WHERE user_id = $1",
          queryParams: [userId]
        });
      } catch (error) {
        console.log(`⚠️  Error deleting user profile for user ${userId}: ${error.message}`);
      }
    }

    // Delete test users
    for (const userId of this.createdData.users) {
      try {
        await processDBRequest({
          query: "DELETE FROM users WHERE id = $1 AND role_id = 3",
          queryParams: [userId]
        });
      } catch (error) {
        console.log(`⚠️  Error deleting user ${userId}: ${error.message}`);
      }
    }

    // Delete test classes
    for (const classData of this.createdData.classes) {
      try {
        await processDBRequest({
          query: "DELETE FROM classes WHERE id = $1",
          queryParams: [classData.id]
        });
        console.log(`🗑️  Deleted test class: ${classData.name}`);
      } catch (error) {
        console.log(`⚠️  Error deleting class ${classData.name}: ${error.message}`);
      }
    }

    // Delete test sections
    for (const sectionData of this.createdData.sections) {
      try {
        await processDBRequest({
          query: "DELETE FROM sections WHERE id = $1",
          queryParams: [sectionData.id]
        });
        console.log(`🗑️  Deleted test section: ${sectionData.name}`);
      } catch (error) {
        console.log(`⚠️  Error deleting section ${sectionData.name}: ${error.message}`);
      }
    }

    // Also clean up any orphaned test data with our prefix
    try {
      await processDBRequest({
        query: "DELETE FROM user_profiles WHERE user_id IN (SELECT id FROM users WHERE email LIKE $1)",
        queryParams: [`${this.testPrefix}%`]
      });
      
      await processDBRequest({
        query: "DELETE FROM users WHERE email LIKE $1 AND role_id = 3",
        queryParams: [`${this.testPrefix}%`]
      });
      
      await processDBRequest({
        query: "DELETE FROM classes WHERE name LIKE $1",
        queryParams: [`${this.testPrefix}%`]
      });
      
      await processDBRequest({
        query: "DELETE FROM sections WHERE name LIKE $1",
        queryParams: [`${this.testPrefix}%`]
      });
    } catch (error) {
      console.log(`⚠️  Error cleaning up orphaned test data: ${error.message}`);
    }

    console.log('✅ Test data cleanup complete');
  }

  // Get test data for use in tests
  getTestData() {
    return {
      classes: this.createdData.classes,
      sections: this.createdData.sections,
      users: this.createdData.users,
      prefix: this.testPrefix
    };
  }
}

module.exports = TestDataManager;
