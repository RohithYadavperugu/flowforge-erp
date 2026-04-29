/**
 * initAdmin.js — Initial Admin Setup Script
 *
 * Run: node backend/scripts/initAdmin.js
 * This will:
 *   1. Drop ALL existing data (Users, Tasks, Departments)
 *   2. Create a clean system with only one Admin
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/userModel');
const Task = require('../models/taskModel');
const Department = require('../models/departmentModel');

dotenv.config();

const initAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/workflow_management');
    console.log('📦 Connected to MongoDB for fresh initialization...');

    // 1. Clear ALL existing data
    await User.deleteMany({});
    await Task.deleteMany({});
    await Department.deleteMany({});
    console.log('🧹 System wiped clean. All demo data removed.');

    // 2. Create Departments (Base set)
    const deptNames = ['CRM', 'Production', 'Store', 'Commercial', 'After Sales Service', 'HR', 'IT'];
    await Promise.all(
      deptNames.map(name =>
        Department.create({
          name,
          workflowRules: {
            allowOvertime: name === 'Production',
            autoAssignTasks: false,
          },
        })
      )
    );
    console.log('✅ Base departments created.');

    // 3. Create the initial Admin
    // You can change these details if you wish
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@workflow.com',
      password: 'adminPassword123', 
      role: 'admin',
      department: 'None',
      status: 'active',
      joinDate: new Date(),
    });

    console.log('');
    console.log('🚀 ──────────────────────────────────────────────────');
    console.log('🚀 SYSTEM INITIALIZED SUCCESSFULLY!');
    console.log('   Admin Account Created:');
    console.log('   Email:    admin@workflow.com');
    console.log('   Password: adminPassword123');
    console.log('');
    console.log('   NOTE: System is now empty. No managers, employees, or tasks.');
    console.log('   Managers and Employees must signup and wait for Admin approval.');
    console.log('🚀 ──────────────────────────────────────────────────');

    process.exit(0);
  } catch (err) {
    console.error('❌ Initialization failed:', err.message);
    process.exit(1);
  }
};

initAdmin();
