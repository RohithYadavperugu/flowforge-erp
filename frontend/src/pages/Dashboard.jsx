import React, { useState } from 'react';
import './Dashboard.css';

const Dashboard = ({ user }) => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  
  const taskStats = {
    total: 10,
    pending: 5,
    inProgress: 3,
    completed: 2,
    overdue: 1
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1>WorkFlow Management System</h1>
          <p className="subtitle">Unified Dashboard for Manufacturing Operations</p>
        </div>
        <div className="header-right">
          <div className="user-profile">
            <img src={user.avatar} alt={user.name} className="avatar" />
            <div className="user-info">
              <p className="user-name">{user.name}</p>
              <p className="user-role">{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Top Stats Row */}
        <section className="stats-row">
          <div className="stat-card overall">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <p className="stat-label">Total Tasks</p>
              <p className="stat-value">{taskStats.total}</p>
            </div>
          </div>
          
          <div className="stat-card pending">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <p className="stat-label">Pending</p>
              <p className="stat-value">{taskStats.pending}</p>
            </div>
          </div>
          
          <div className="stat-card in-progress">
            <div className="stat-icon">⚙️</div>
            <div className="stat-content">
              <p className="stat-label">In Progress</p>
              <p className="stat-value">{taskStats.inProgress}</p>
            </div>
          </div>
          
          <div className="stat-card completed">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <p className="stat-label">Completed</p>
              <p className="stat-value">{taskStats.completed}</p>
            </div>
          </div>
          
          <div className="stat-card overdue">
            <div className="stat-icon">🚨</div>
            <div className="stat-content">
              <p className="stat-label">Overdue</p>
              <p className="stat-value">{taskStats.overdue}</p>
            </div>
          </div>
        </section>

        {/* Tasks Section */}
        <section className="tasks-section">
          <div className="section-header">
            <h2>My Assigned Tasks</h2>
            <div className="filter-buttons">
              <button 
                className={selectedFilter === 'all' ? 'active' : ''} 
                onClick={() => setSelectedFilter('all')}
              >
                All
              </button>
              <button 
                className={selectedFilter === 'pending' ? 'active' : ''} 
                onClick={() => setSelectedFilter('pending')}
              >
                Pending
              </button>
              <button 
                className={selectedFilter === 'in-progress' ? 'active' : ''} 
                onClick={() => setSelectedFilter('in-progress')}
              >
                In Progress
              </button>
              <button 
                className={selectedFilter === 'completed' ? 'active' : ''} 
                onClick={() => setSelectedFilter('completed')}
              >
                Completed
              </button>
            </div>
          </div>

          <div className="tasks-grid">
            {/* Sample Task Card */}
            <div className="task-card high-priority in-progress">
              <div className="task-header">
                <span className="task-id">TASK-001</span>
                <span className="priority-badge high">HIGH</span>
              </div>
              <h3>Process Customer Order #CRM-2024-001</h3>
              <p className="task-description">Review and validate customer order for bulk purchase</p>
              <div className="task-meta">
                <span className="department">CRM</span>
                <span className="deadline">Due: Nov 20, 5:00 PM</span>
              </div>
              <div className="deadline-meter">
                <div className="meter-bar in-progress"></div>
                <span className="time-left">4 days remaining</span>
              </div>
              <div className="task-footer">
                <button className="btn-view">View Details</button>
                <span className="status-badge in-progress">In Progress</span>
              </div>
            </div>

            {/* Sample Task Card */}
            <div className="task-card high-priority pending">
              <div className="task-header">
                <span className="task-id">TASK-002</span>
                <span className="priority-badge high">HIGH</span>
              </div>
              <h3>Production Schedule Setup</h3>
              <p className="task-description">Create and assign production schedule for order</p>
              <div className="task-meta">
                <span className="department">Production</span>
                <span className="deadline">Due: Nov 21, 5:00 PM</span>
              </div>
              <div className="deadline-meter">
                <div className="meter-bar pending"></div>
                <span className="time-left">5 days remaining</span>
              </div>
              <div className="task-footer">
                <button className="btn-view">View Details</button>
                <span className="status-badge pending">Pending</span>
              </div>
            </div>

            {/* Sample Task Card */}
            <div className="task-card high-priority completed">
              <div className="task-header">
                <span className="task-id">TASK-003</span>
                <span className="priority-badge high">HIGH</span>
              </div>
              <h3>Raw Material Requisition</h3>
              <p className="task-description">Check and requisition raw materials from store</p>
              <div className="task-meta">
                <span className="department">Store</span>
                <span className="deadline">Due: Nov 19, 5:00 PM</span>
              </div>
              <div className="deadline-meter">
                <div className="meter-bar completed"></div>
                <span className="time-left">Completed on Nov 19</span>
              </div>
              <div className="task-footer">
                <button className="btn-view">View Details</button>
                <span className="status-badge completed">Completed</span>
              </div>
            </div>

            {/* Sample Task Card */}
            <div className="task-card medium-priority in-progress">
              <div className="task-header">
                <span className="task-id">TASK-004</span>
                <span className="priority-badge medium">MEDIUM</span>
              </div>
              <h3>Commercial Proposal Review</h3>
              <p className="task-description">Review and approve commercial proposal for client</p>
              <div className="task-meta">
                <span className="department">Commercial</span>
                <span className="deadline">Due: Nov 22, 5:00 PM</span>
              </div>
              <div className="deadline-meter">
                <div className="meter-bar in-progress"></div>
                <span className="time-left">6 days remaining</span>
              </div>
              <div className="task-footer">
                <button className="btn-view">View Details</button>
                <span className="status-badge in-progress">In Progress</span>
              </div>
            </div>

            {/* Sample Task Card */}
            <div className="task-card high-priority pending overdue">
              <div className="task-header">
                <span className="task-id">TASK-005</span>
                <span className="priority-badge high">HIGH</span>
              </div>
              <h3>Payment Verification</h3>
              <p className="task-description">Verify advance payment received from customer</p>
              <div className="task-meta">
                <span className="department">Commercial</span>
                <span className="deadline">Due: Nov 18, 5:00 PM</span>
              </div>
              <div className="deadline-meter">
                <div className="meter-bar overdue"></div>
                <span className="time-left">2 days overdue ⚠️</span>
              </div>
              <div className="task-footer">
                <button className="btn-view">View Details</button>
                <span className="status-badge pending">Pending</span>
              </div>
            </div>
          </div>
        </section>

        {/* Department Overview */}
        <section className="department-section">
          <h2>Department Performance</h2>
          <div className="department-grid">
            <div className="dept-card crm">
              <h3>⚙️ CRM</h3>
              <p className="completion-rate">92.5% Complete</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '92.5%'}}></div>
              </div>
              <p className="dept-info">8 tasks | 2 overdue</p>
            </div>

            <div className="dept-card production">
              <h3>🏭 Production</h3>
              <p className="completion-rate">88.3% Complete</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '88.3%'}}></div>
              </div>
              <p className="dept-info">12 tasks | 1 overdue</p>
            </div>

            <div className="dept-card store">
              <h3>📦 Store</h3>
              <p className="completion-rate">85.7% Complete</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '85.7%'}}></div>
              </div>
              <p className="dept-info">10 tasks | 0 overdue</p>
            </div>

            <div className="dept-card commercial">
              <h3>💰 Commercial</h3>
              <p className="completion-rate">90.2% Complete</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '90.2%'}}></div>
              </div>
              <p className="dept-info">7 tasks | 1 overdue</p>
            </div>

            <div className="dept-card service">
              <h3>🔧 After Sales</h3>
              <p className="completion-rate">91.5% Complete</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '91.5%'}}></div>
              </div>
              <p className="dept-info">6 tasks | 0 overdue</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
