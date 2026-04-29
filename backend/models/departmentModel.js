const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  employeeCount: {
    type: Number,
    default: 0
  },
  workflowRules: {
    allowOvertime: { type: Boolean, default: false },
    autoAssignTasks: { type: Boolean, default: true },
    requireAdminApprovalForReassignment: { type: Boolean, default: false }
  },
  dynamicFields: [{
    label: String,
    name: String,
    type: { type: String, enum: ['text', 'number', 'date', 'select'] },
    options: [String],
    required: { type: Boolean, default: false }
  }]
}, {
  timestamps: true
});

const Department = mongoose.model('Department', departmentSchema);

module.exports = Department;
