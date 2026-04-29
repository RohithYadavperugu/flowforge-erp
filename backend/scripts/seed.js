/**
 * seed.js — Database Seed Script
 *
 * Run: node backend/scripts/seed.js
 * This will:
 *   1. Drop existing Users, Tasks, Departments
 *   2. Create 5 departments
 *   3. Create 15 users (1 admin, 5 managers, 9 employees)
 *   4. Create 15 realistic tasks across all departments
 *
 * All users get password: "password123"
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/userModel');
const Task = require('../models/taskModel');
const Department = require('../models/departmentModel');
const sampleUsers = require('../../sample-data/users.json').users;
const sampleTasks = require('../../sample-data/tasks.json').tasks;

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/workflow_management');
    console.log('📦 Connected to MongoDB for seeding...');

    // 1. Clear existing data
    await User.deleteMany({});
    await Task.deleteMany({});
    await Department.deleteMany({});
    console.log('🧹 Cleared existing data');

    // 2. Create Departments
    const deptNames = ['CRM', 'Production', 'Store', 'Commercial', 'After Sales Service'];
    await Promise.all(
      deptNames.map(name =>
        Department.create({
          name,
          workflowRules: {
            allowOvertime: name === 'Production',
            autoAssignTasks: true,
          },
        })
      )
    );
    console.log('✅ Departments seeded:', deptNames.join(', '));

    // 3. Create Users (numeric id → ObjectId map)
    const userIdMap = {};
    for (const u of sampleUsers) {
      const newUser = await User.create({
        name: u.name,
        email: u.email,
        password: 'password123', // Will be hashed by pre-save hook
        role: u.role,
        department: u.department || 'None',
        avatar: u.avatar,
        status: 'active', // All seeded users start active
        joinDate: new Date(u.joinDate),
      });
      userIdMap[u.id] = newUser._id;
      console.log(`  👤 Created: ${u.name} (${u.role}) — ${u.email}`);
    }
    console.log(`✅ Users seeded: ${sampleUsers.length} total`);

    // 4. Create Tasks
    for (const t of sampleTasks) {
      const assignedTo = userIdMap[t.assignedTo];
      const createdBy = userIdMap[t.createdBy];

      if (!assignedTo || !createdBy) {
        console.warn(`  ⚠️  Skipping task "${t.title}" — user ID ${t.assignedTo} or ${t.createdBy} not found`);
        continue;
      }

      const deadline = new Date(t.deadline);
      const now = new Date();

      // Determine actual status: if deadline passed and not completed → failed
      let finalStatus = t.status;
      if (finalStatus !== 'completed' && finalStatus !== 'failed' && deadline < now) {
        finalStatus = 'failed';
      }

      await Task.create({
        title: t.title,
        description: t.description,
        department: t.department,
        assignedTo,
        createdBy,
        status: finalStatus,
        priority: t.priority,
        deadline,
        completedAt: finalStatus === 'completed' ? new Date(t.deadline) : undefined,
        history: [
          {
            status: 'pending',
            updatedAt: new Date(t.createdAt),
            updatedBy: createdBy,
          },
          ...(finalStatus !== 'pending'
            ? [{ status: finalStatus, updatedAt: now, updatedBy: createdBy }]
            : []),
        ],
        createdAt: new Date(t.createdAt),
      });

      console.log(`  📋 Task: "${t.title}" [${finalStatus}] → ${t.department}`);
    }

    console.log(`✅ Tasks seeded: ${sampleTasks.length} total`);
    console.log('');
    console.log('🚀 ──────────────────────────────────────────────────');
    console.log('🚀 Seeding complete! Demo credentials:');
    console.log('   Admin:    admin@mfg.com           / password123');
    console.log('   Manager:  manager.crm@mfg.com     / password123');
    console.log('   Employee: emp1.crm@mfg.com        / password123');
    console.log('🚀 ──────────────────────────────────────────────────');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    console.error(err);
    process.exit(1);
  }
};

seedDB();
