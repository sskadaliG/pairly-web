# pairly-web

The frontend for **Pairly**, a Tinder-inspired app for meeting people. Swipe through a feed of people, send interest, accept or reject requests, see your connections, and chat with them live.

The backend (an Express + MongoDB REST API) lives in a separate `Pairly` project.

## Tech stack

- [React 19](https://react.dev) with the [React Compiler](https://react.dev/learn/react-compiler)
- [Vite](https://vite.dev) for the dev server and builds
- [Tailwind CSS v4](https://tailwindcss.com) for styling
- [daisyUI v5](https://daisyui.com) for UI components, with a custom `pairly` theme
- [React Router v7](https://reactrouter.com) for client-side routing
- [Redux Toolkit](https://redux-toolkit.js.org) and React Redux for app state
- [Axios](https://axios-http.com) for API calls
- [Motion](https://motion.dev) for the swipe animations
- [Socket.IO client](https://socket.io/docs/v4/client-api/) for live chat
- ESLint for linting

## Getting started

Requires [Node.js](https://nodejs.org) (current LTS) and the Pairly backend running on http://localhost:3000.

```bash
npm install
npm run dev
```

The app runs at http://localhost:5173.

The backend must allow CORS from `http://localhost:5173` with `credentials: true`, because login uses an httpOnly cookie. This applies to both the REST API and the Socket.IO server.

The backend address is set in `src/utils/constants.js`:

- `SERVER_URL` is `http://localhost:3000` in development (`import.meta.env.DEV`). In a production build it's the page's own address (`window.location.origin`), because the backend serves the built app itself.
- `BASE_URL` is `SERVER_URL + "/api"`, for the REST API.
- Chat connects to `SERVER_URL` itself, without `/api`: Socket.IO would treat a path as a namespace.

## Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server with hot reload |
| `npm run build`   | Build for production into `dist/`    |
| `npm run preview` | Serve the production build locally   |
| `npm run lint`    | Run ESLint                           |

## Features

- **Signup** with the required fields (name, email, password, gender) and validation that matches the backend. After signing up, you're logged in automatically and taken to your profile, with a welcome message and a "Skip for now" link to the feed.
- **Login** with form validation and server error messages.
- **Forgot and reset password**: request a reset link by email, then set a new password from the link. In development, the backend prints the link in its terminal instead of emailing it.
- **Stay logged in** after a refresh: the app loads the user from the cookie, or sends you to the login page. Login, signup, forgot password and reset password are open to logged-out users.
- **Swipe feed** showing one person at a time:
  - Drag the card right for Interested or left for Ignore. The card tilts and shows an INTERESTED or NOPE label as you drag.
  - Swipe past 100px, or flick quickly, to send. A shorter drag springs back.
  - The Ignore and Interested buttons fly the card off the same way.
  - The next person waits underneath and moves forward after each swipe. A new batch loads when the feed runs out.
- **Connection requests** from people interested in you, with Accept and Reject buttons.
- **Connections** list of people you've matched with, like a chat list:
  - Each card previews the latest message ("You: " in front of yours), cut off with "…" to one line, with a short time: "10:42 AM" today, "Yesterday", or a date like "Dec 27". It's bold when there are unread messages, and "No messages yet" when you haven't chatted.
  - The Message button shows a "2 new" badge for unread messages.
  - The most recent chat comes first, and people you haven't messaged come last.
  - While the page is open, a new message (sent or received) updates that card's preview and badge and moves it to the top.
- **Chat** with your connections, live:
  - Opens with the latest 100 messages, then new messages appear instantly without refreshing, in every tab you have open.
  - Your messages are on the right in the brand color, theirs on the left, each with the time it was sent.
  - The messages scroll inside a fixed-height window and jump to the newest one.
  - A header shows the person's photo or initial and a back link to Connections.
  - Sending shows an error if the message is refused (for example, you're not connected) or the server can't be reached within 5 seconds.
  - **Read receipts:** "Seen" appears under your latest message the other person has read, live and after a refresh. Messages count as read only while their chat is open in a visible tab.
- **Edit profile** with a live preview of your card.
- **Change password** with a confirmation check.
- **Initial avatars**: people without a photo get the first letter of their name.
- **Navbar** with a welcome message and a profile dropdown (Edit profile, Edit password, Connections, Requests, Logout). A badge on your profile picture and next to Connections shows your total unread messages ("9+" above 9). It updates live: up when a message arrives, down when you read a chat, in every tab.
- **Dark mode** toggle in the navbar. The choice is remembered, and the first visit follows the system setting.

## Project structure

```
src/
├── main.jsx                  # Entry point, renders <App />
├── App.jsx                   # Redux provider, router and routes (most pages lazy-loaded)
├── index.css                 # Tailwind, daisyUI and the custom pairly theme
public/
├── favicon.svg
└── theme.js                  # Sets the light or dark theme before the page draws
├── components/
│   ├── Body.jsx              # Layout: navbar, page content (<Outlet />) with a loading spinner, footer
│   ├── NavBar.jsx            # Logo, welcome message, profile dropdown, logout
│   ├── Footer.jsx            # Footer kept at the bottom of the page
│   ├── Login.jsx             # Login form with validation
│   ├── Signup.jsx            # Signup form, then auto login and go to profile
│   ├── ForgotPassword.jsx    # Request a password reset link
│   ├── ResetPassword.jsx     # Set a new password from the reset link
│   ├── Feed.jsx              # Home page: loads the feed, stacks the current and next card
│   ├── SwipeCard.jsx         # Draggable card with tilt, labels and Ignore / Interested
│   ├── UserCard.jsx          # Reusable person card with a lazy-loaded photo; buttons passed as children
│   ├── Requests.jsx          # Received requests with Accept / Reject
│   ├── Connections.jsx       # Your connections: message preview, unread badge, Message button
│   ├── Chat.jsx              # Chat history, live messages and the message box
│   ├── Profile.jsx           # Loads the user, welcome banner for new users
│   ├── EditProfile.jsx       # Profile form with live card preview
│   ├── EditPassword.jsx      # Change password form
│   └── SocketProvider.jsx    # Opens one socket after login, closes it on logout
├── hooks/
│   ├── useFetchUser.js       # Restores the logged-in user; redirects to login except on public pages
│   └── useTheme.js           # Light / dark theme toggle
└── utils/
    ├── constants.js          # SERVER_URL, BASE_URL and the backend's default photo URL
    ├── photo.js              # hasPhoto and getInitial helpers
    ├── time.js               # formatPreviewTime: "10:42 AM", "Yesterday" or "Dec 27"
    ├── socket.js             # Opens the Socket.IO connection with the login cookie
    ├── socketContext.js      # SocketContext and the useSocket() hook
    ├── validation.js         # Form validation for login, signup, forgot and reset password
    ├── appStore.js           # Redux store
    ├── userSlice.js          # Logged-in user
    ├── feedSlice.js          # Feed users
    ├── requestsSlice.js      # Received connection requests
    └── connectionsSlice.js   # Connections, addLatestMessage for live previews
```

## Routes

All pages render inside the `Body` layout, so the navbar and footer appear on every page.

| Path                | Page                                           |
| ------------------- | ---------------------------------------------- |
| `/`                 | Home (feed)                                    |
| `/login`            | Login                                          |
| `/signup`           | Sign up                                        |
| `/forgot-password`  | Forgot password                                |
| `/reset-password`   | Reset password (`?token=` from the reset link) |
| `/profile`          | Edit profile                                   |
| `/profile/password` | Change password                                |
| `/requests`         | Connection requests                            |
| `/connections`      | Connections                                    |
| `/chat/:userId`     | Chat with a connection                         |

## Backend API used

All endpoints are under `/api` (`BASE_URL`), for example `POST /api/login`.

| Method | Endpoint                             | Used for                        |
| ------ | ------------------------------------ | ------------------------------- |
| POST   | `/api/signup`                            | Create an account               |
| POST   | `/api/login`                             | Log in (also after signup)      |
| POST   | `/api/logout`                            | Log out                         |
| POST   | `/api/forgot-password`                   | Request a reset link            |
| POST   | `/api/reset-password`                    | Set a new password              |
| GET    | `/api/profile/view`                      | Load the logged-in user         |
| PATCH  | `/api/profile/edit`                      | Save profile                    |
| PATCH  | `/api/profile/password`                  | Change password                 |
| GET    | `/api/feed`                              | Feed users                      |
| POST   | `/api/request/send/:status/:userId`      | Ignore or Interested            |
| GET    | `/api/user/requests/received`            | Received requests               |
| POST   | `/api/request/review/:status/:requestId` | Accept or Reject                |
| GET    | `/api/user/connections`                  | Connections, newest chat first, with unread counts and latest messages |
| GET    | `/api/user/unread-count`                 | Navbar unread total             |
| GET    | `/api/chat/:userId`                      | Chat history (connections only) |

All requests send the auth cookie with `withCredentials: true`.

## Live chat (Socket.IO)

The app opens **one** Socket.IO connection to the backend (at `SERVER_URL`) after you log in, and closes it when you log out. `SocketProvider` (in `Body.jsx`) shares it through a React context, and pages get it with `useSocket()`. Each page only adds its own listeners while it's open and removes them with `socket.off` when you leave, so the connection stays open for the rest of the app.

The backend checks the login cookie before accepting the connection, and puts each user in a room named after their user ID.

| Direction         | Event          | Data                   | Used for                                                                                                                                                     |
| ----------------- | -------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Browser → backend | `sendMessage`  | `{ toUserId, text }`   | Send a message. The backend replies `{ ok: true }` or `{ ok: false, error }`.                                                                                |
| Backend → browser | `newMessage`   | The saved message      | A message you sent or received. The chat page adds it if it belongs to this chat.                                                                            |
| Browser → backend | `markRead`     | `{ fromUserId }`       | You've read this person's messages: sent when the chat opens, when their message arrives, and when you come back to the tab (only while the tab is visible). |
| Backend → browser | `messagesRead` | `{ readerId, readAt }` | The other person read your messages. The chat page sets `readAt` and moves "Seen".                                                                           |
| Backend → browser | `unreadCount`  | `{ count }`            | Your total unread messages, sent on connect, when a message arrives for you, and when you read a chat. The navbar badge shows it.                           |

Who listens:

- **Navbar:** `unreadCount`. It also fetches `GET /api/user/unread-count` once when the socket is ready, because the on-connect count can arrive before the listener is added.
- **Connections:** every `newMessage` updates that person's card with `addLatestMessage`: the preview, the badge (only for messages to you) and its place at the top. The page refetches the real data every time it opens.
- **Chat:** `newMessage`, `messagesRead`, and sends `markRead` and `sendMessage`.

Messages are saved before they are delivered, and only connections can message each other.

## Performance

- **Pages load when they're opened.** The feed and login are part of the main bundle, because people land on them first. Every other page is loaded with `React.lazy` the first time it's visited, and a single `<Suspense>` in `Body.jsx` shows a spinner meanwhile, keeping the navbar and footer on screen.
- **Chat page code stays out of the first download.** The chat page downloads only when a chat is opened. `socket.io-client` is in the main bundle (about 13 kB gzipped), because the live navbar badge needs it on every page.
- **Photos load near the screen.** Card photos use `loading="lazy"`, so long lists like Connections and Requests only download the photos you scroll to.
- **Compressed API responses.** The backend gzips responses over 1 kB. The browser unzips them automatically, so no frontend code is involved.

Run `npm run build` to see the size of each file in `dist/assets`.

## Styling

- The custom daisyUI theme `pairly` is defined in `src/index.css`: rose `primary`, violet `secondary`, white cards on a softly tinted `base-200` background, and a dark `neutral` footer.
- A matching dark theme, `pairly-dark`, keeps the same brand colors on dark backgrounds.
- Components use theme colors (`btn-primary`, `bg-base-200`, `from-primary to-secondary`), so changing the theme in `index.css` restyles the whole app, in both light and dark mode.
- `public/theme.js` sets the theme before the page draws, so dark mode doesn't flash white on load. `index.html` loads it as a plain (not module) script, so it runs right away. It's a file rather than an inline script because the backend's Content Security Policy only allows scripts from the server.

## Deployment

In production there's no separate frontend server: the backend's `npm run build` clones this repo, builds it into the backend's `public/` folder, and Express serves it at the same address as the API. One address means the login cookie is a first-party cookie, so it works even in browsers that block third-party cookies.

So **push to GitHub before deploying**: the backend builds whatever is on `main`. See the backend README for the hosting setup (Render and MongoDB Atlas, not live yet).

## Next steps

- Clear a connection card's badge live when you read that chat in another tab (for now it updates when the page is opened again)
- Send password reset links by email (the backend only logs them for now)
- Deploy to Render with MongoDB Atlas
