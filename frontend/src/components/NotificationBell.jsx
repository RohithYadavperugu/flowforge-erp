import React from 'react';
import useNotificationStore from '../store/notificationStore';
import { Bell, Check } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import './NotificationBell.css';

const NotificationBell = () => {
  const { notifications, markAsRead } = useNotificationStore();
  const unreadCount = notifications.filter(n => !n.read).length;
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="notification-wrapper">
      <button className="bell-btn" onClick={() => setIsOpen(!isOpen)}>
        <Bell />
        {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="dropdown-header">
            <h3>Notifications</h3>
          </div>
          <div className="dropdown-body">
            {notifications.length === 0 ? (
              <p className="empty">No new alerts</p>
            ) : (
              notifications.map(n => (
                <div key={n.id} className={`notification-item ${n.read ? 'read' : 'unread'}`}>
                  <p>{n.message}</p>
                  <div className="item-footer">
                    <span>{formatDistanceToNow(n.timestamp)} ago</span>
                    {!n.read && (
                      <button onClick={() => markAsRead(n.id)}>
                        <Check size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
