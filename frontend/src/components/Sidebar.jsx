import { useEffect, useMemo, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import { Search, UsersRound } from "lucide-react";

const Sidebar = () => {
  const {
    getUsers,
    users,
    selectedUser,
    setSelectedUser,
    isUsersLoading,
    unreadCounts,
    latestMessages,
  } = useChatStore();

  const { onlineUsers } = useAuthStore();
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const onlineCount = Math.max(0, onlineUsers.length - 1);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return users.filter((user) => {
      const matchesOnline =
        !showOnlineOnly || onlineUsers.includes(user._id);

      const matchesSearch =
        !normalizedQuery ||
        user.fullName?.toLowerCase().includes(normalizedQuery) ||
        user.email?.toLowerCase().includes(normalizedQuery);

      return matchesOnline && matchesSearch;
    });
  }, [users, showOnlineOnly, onlineUsers, query]);

  if (isUsersLoading) return <SidebarSkeleton />;

  return (
    <aside className="cs-sidebar">
      <div className="cs-sidebar-top">
        <div className="cs-sidebar-heading-row">
          <div className="cs-sidebar-title">
            <span className="cs-sidebar-title-icon">
              <UsersRound size={19} />
            </span>
            <div>
              <h2>Messages</h2>
              <p>{users.length} contacts</p>
            </div>
          </div>

          <span className="cs-online-count">{onlineCount} online</span>
        </div>

        <label className="cs-search">
          <Search size={16} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
          />
        </label>

        <div className="cs-online-filter">
          <label className="cs-online-filter-label">
            <input
              type="checkbox"
              checked={showOnlineOnly}
              onChange={(event) =>
                setShowOnlineOnly(event.target.checked)
              }
              className="cs-switch"
            />
            Show online only
          </label>
        </div>
      </div>

      <div className="cs-contact-list">
        {filteredUsers.map((user, index) => {
          const isOnline = onlineUsers.includes(user._id);
          const isActive = selectedUser?._id === user._id;
          const unreadCount = unreadCounts[user._id] || 0;
          const hasUnread = unreadCount > 0;
          const latest = latestMessages[user._id];

          return (
            <button
              key={user._id}
              type="button"
              onClick={() => setSelectedUser(user)}
              className={`cs-contact ${
                isActive ? "is-active" : ""
              } ${hasUnread ? "has-unread" : ""}`}
              style={{ "--contact-index": index }}
            >
              <span className="cs-contact-avatar-wrap">
                <img
                  src={user.profilePic || "/avatar.png"}
                  alt={user.fullName}
                  className="cs-contact-avatar"
                />
                <span
                  className={`cs-status-dot ${
                    isOnline ? "is-online" : ""
                  }`}
                  aria-label={isOnline ? "Online" : "Offline"}
                />
              </span>

              <span className="cs-contact-copy">
                <span className="cs-contact-row">
                  <span className="cs-contact-name">
                    {user.fullName}
                  </span>

                  {hasUnread && (
                    <span
                      className="cs-unread-badge"
                      aria-label={`${unreadCount} unread messages`}
                    >
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </span>

                <span
                  className={`cs-contact-preview ${
                    hasUnread ? "is-unread" : ""
                  }`}
                >
                  {hasUnread
                    ? latest?.text || "New message"
                    : latest?.text ||
                      (isOnline ? "Online now" : "Offline")}
                </span>
              </span>

              {hasUnread && (
                <span className="cs-unread-pulse" aria-hidden="true" />
              )}
            </button>
          );
        })}

        {filteredUsers.length === 0 && (
          <div className="cs-empty-users">
            {query
              ? "No contacts match your search."
              : showOnlineOnly
                ? "No contacts are online right now."
                : "No contacts available."}
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
