import { io } from "socket.io-client";
import { SERVER_URL } from "./constants";

// Opens a live connection to the backend. withCredentials sends the login cookie,
// which the backend's io.use checks before letting the connection in.
export const createSocketConnection = () =>
  // The server address without /api: io() would treat "/api" as a Socket.IO namespace
  io(SERVER_URL, { withCredentials: true });
