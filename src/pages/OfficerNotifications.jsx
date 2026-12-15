import { useEffect, useState } from "react";
import "./Notifications.css";

function OfficerNotifications({ onBack, onOpenVerification }) {
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  const API_URL = "http://localhost:5000/api/notifications";

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch notifications");
      }

      setNotifications(data.notifications || []);
    } catch (error) {
      console.error("Officer notification fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}/read`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to mark as read");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );
    } catch (error) {
      console.error("Mark as read error:", error);
      alert(error.message);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch(`${API_URL}/read-all`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update notifications");
      }

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );
    } catch (error) {
      console.error("Mark all as read error:", error);
      alert(error.message);
    }
  };

  const handleNotificationClick = async (item) => {
    if (item.type === "PlacementVerification") {
      if (!item.isRead) {
        await markAsRead(item._id);
      }

      onOpenVerification();
    }
  };

  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const readCount = notifications.length - unreadCount;

  const filteredNotifications = notifications.filter((item) => {
    if (activeFilter === "Unread") return !item.isRead;
    if (activeFilter === "Read") return item.isRead;
    return true;
  });

  const getNotificationIcon = (type) => {
    switch (type) {
      case "PlacementVerification":
        return "🎓";
      case "Application":
        return "📋";
      case "TechnicalRound":
        return "📅";
      case "PlacementDrive":
        return "💼";
      default:
        return "🔔";
    }
  };

  return (
    <div className="notifications-page">
      <header className="notifications-topbar">
        <div className="notifications-brand">🎓 CareerSync</div>

        <button className="notifications-back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>
      </header>

      <main className="notifications-main">
        <div className="notifications-heading">
          <div>
            <span className="notifications-eyebrow">
              PLACEMENT OFFICER PORTAL
            </span>
            <h1>Notifications 🔔</h1>
            <p>Stay updated with your campus placement activities.</p>
          </div>

          {unreadCount > 0 && (
            <button
              className="notifications-mark-all"
              onClick={markAllAsRead}
            >
              ✓ Mark all as read
            </button>
          )}
        </div>

        <div className="notifications-stats">
          <div className="notification-stat-card">
            <span>🔔 Total Notifications</span>
            <strong>{notifications.length}</strong>
          </div>

          <div className="notification-stat-card">
            <span>🔵 Unread</span>
            <strong>{unreadCount}</strong>
          </div>

          <div className="notification-stat-card">
            <span>✓ Read</span>
            <strong>{readCount}</strong>
          </div>
        </div>

        <section className="notifications-content">
          <div className="notifications-filter">
            <h2>Recent Activity</h2>

            <div className="notification-filter-tabs">
              {["All", "Unread", "Read"].map((filter) => (
                <button
                  key={filter}
                  className={activeFilter === filter ? "active" : ""}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                  {filter === "Unread" && unreadCount > 0 && (
                    <span>{unreadCount}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="notifications-empty">
              Loading notifications...
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="notifications-empty">
              <div>🔔</div>
              <h3>No notifications found</h3>
              <p>
                {activeFilter === "All"
                  ? "You are all caught up! New updates will appear here."
                  : `You have no ${activeFilter.toLowerCase()} notifications.`}
              </p>
            </div>
          ) : (
            <div className="notifications-list">
              {filteredNotifications.map((item) => (
                <article
                  className={`notification-card ${
                    item.isRead ? "read" : "unread"
                  } ${
                    item.type === "PlacementVerification"
                      ? "officer-clickable-notification"
                      : ""
                  }`}
                  key={item._id}
                  onClick={() => handleNotificationClick(item)}
                >
                  <div className="notification-card-icon">
                    {getNotificationIcon(item.type)}
                  </div>

                  <div className="notification-card-body">
                    <div className="notification-card-title">
                      <h3>{item.title}</h3>
                      {!item.isRead && <span className="new-label">NEW</span>}
                    </div>

                    <p>{item.message}</p>

                    <small>
                      🕒{" "}
                      {new Date(item.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </small>

                    {item.type === "PlacementVerification" && (
                      <small className="officer-notification-hint">
                        Click to review placement verification →
                      </small>
                    )}
                  </div>

                  {!item.isRead && (
                    <button
                      className="notification-read-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        markAsRead(item._id);
                      }}
                    >
                      Mark as read
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default OfficerNotifications;