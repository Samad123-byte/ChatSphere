# ChatSphere mobile navigation fix 1.4

## Fixed

- Removed the white strip appearing below the app on Android Chrome/Samsung devices.
- The selected theme now applies to `<html>`, `<body>`, `#root`, and the React app wrapper.
- Added dynamic mobile viewport support (`100dvh`).
- Added `viewport-fit=cover` and `interactive-widget=resizes-content`.
- Opening a chat on mobile now creates a temporary browser-history state.
- Android hardware Back closes the open conversation first.
- The in-app back arrow performs the same navigation correctly.
- The user is no longer unexpectedly sent to Profile or Settings when pressing Back from an open chat.
- The main ChatSphere navbar is hidden while a mobile conversation is open.
- A dedicated conversation header with Back, avatar, contact name, and status is shown instead.
- The redundant X close button is hidden on mobile.
- The message composer respects bottom safe-area spacing.
- Existing desktop behavior, REST API, Socket.IO, unread messages, login, and message logic remain unchanged.

## Frontend files changed

- `index.html`
- `src/App.jsx`
- `src/pages/HomePage.jsx`
- `src/store/useChatStore.js`
- `src/index.css`
