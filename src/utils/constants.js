// The backend server. Socket.IO connects here (at /socket.io).
// import.meta.env.DEV is set by Vite: true with npm run dev, false in npm run build.
// - In development the page comes from Vite (localhost:5173), so we name the backend.
// - In production Express serves the page itself, so the backend is the page's own
//   address (window.location.origin), whatever the live site is called.
export const SERVER_URL = import.meta.env.DEV
  ? "http://localhost:3000"
  : window.location.origin;

// The REST API lives under /api, so its addresses never clash with page addresses
export const BASE_URL = SERVER_URL + "/api";

// The backend saves this URL when a user has not added a photo
export const DEFAULT_PHOTO_URL =
  "https://cdn.vectorstock.com/i/1000v/42/08/avatar-default-user-profile-icon-social-media-vector-57234208.jpg";
