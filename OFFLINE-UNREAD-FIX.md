# ChatSphere offline unread fix

## Problem

The previous unread system only lived in the frontend Zustand store. Logging out
cleared that in-memory state. Messages sent while the user was offline were saved
in MongoDB, but after login the frontend did not know which conversations were new.

## Fix

- New messages save `isRead: false` in MongoDB.
- Opening a conversation marks received unread messages as read.
- `/api/messages/users` now returns:
  - each contact
  - `unreadCount`
  - `latestMessage`
- Conversations are sorted by `latestMessage.createdAt`.
- The frontend hydrates unread badges and previews immediately after login.
- Live Socket.IO unread behavior continues to work.

## No migration required

Historic messages created before this update do not contain `isRead`, so they are
not counted as newly unread. Messages created after deployment use the persistent
read/unread field automatically.

## Deployment order

1. Push all changed files.
2. Redeploy the backend first.
3. Redeploy the frontend second.
4. Test:
   - Login as A
   - Logout A
   - Send A a message from B
   - Login A again
   - B should already be at the top with an unread badge
