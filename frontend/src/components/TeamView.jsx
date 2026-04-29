import React, { useState } from 'react';
import '../styles/Components.css';

const TeamView = ({ user }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const teamMembers = [
    { id: 1, name: 'Priya Sharma', role: 'Senior Associate', department: 'CRM', tasksCompleted: 25, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya' },
    { id: 2, name: 'Rajesh Kumar', role: 'Associate', department: 'CRM', tasksCompleted: 19, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rajesh' },
    { id: 3, name: 'Neha Singh', role: 'Junior Associate', department: 'Production', tasksCompleted: 12, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=neha' },
    { id: 4, name: 'Vikram Singh', role: 'Production Lead', department: 'Production', tasksCompleted: 31, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=vikram' },
    { id: 5, name: 'Amit Patel', role: 'Store Manager', department: 'Store', tasksCompleted: 28, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=amit' }
  ];

  const filteredMembers = teamMembers.filter(member =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="team-view">
      <h2>Team Members</h2>
      
      <div className="search-box">
        <input
          type="text"
          placeholder="Search by name or department..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="team-grid">
        {filteredMembers.map(member => (
          <div key={member.id} className="team-card">
            <img src={member.avatar} alt={member.name} className="team-avatar" />
            <h3 className="team-name">{member.name}</h3>
            <p className="team-role">{member.role}</p>
            <p className="team-dept">{member.department}</p>
            <div className="team-stats">
              <p>📋 {member.tasksCompleted} Tasks Completed</p>
            </div>
            <button className="btn-view-profile">View Profile</button>
          </div>
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <div className="empty-state">
          <p>No team members found matching your search.</p>
        </div>
      )}
    </div>
  );
};

export default TeamView;
