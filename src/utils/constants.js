// The backend server. Socket.IO connects here (at /socket.io).
export const SERVER_URL = "http://localhost:3000";

// The REST API lives under /api, so its addresses never clash with page addresses
export const BASE_URL = SERVER_URL + "/api";

// The backend saves this URL when a user has not added a photo
export const DEFAULT_PHOTO_URL =
  "https://cdn.vectorstock.com/i/1000v/42/08/avatar-default-user-profile-icon-social-media-vector-57234208.jpg";
