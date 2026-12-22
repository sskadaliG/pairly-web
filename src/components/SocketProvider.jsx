import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { createSocketConnection } from "../utils/socket";
import { SocketContext } from "../utils/socketContext";

// Opens one socket when you log in and closes it when you log out.
// Every page inside shares it: the navbar, Connections and Chat.
const SocketProvider = ({ children }) => {
  // Only the ID, not the whole user: editing your profile changes the user
  // object, and that shouldn't close and reopen the connection
  const userId = useSelector((store) => store.user?._id);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Logged out: no socket (the backend would refuse it anyway)
    if (!userId) {
      return;
    }

    const newSocket = createSocketConnection();
    // Share the socket once it's connected (the backend accepted the login),
    // so pages get a socket that's ready to use. After a reconnect this sets
    // the same socket again, which React ignores.
    newSocket.on("connect", () => {
      console.log("Socket connected:", newSocket.id);
      setSocket(newSocket);
    });
    // Runs when the backend's io.use refuses us, e.g. "Please login again"
    newSocket.on("connect_error", (err) => {
      console.log("Socket connection refused:", err.message);
    });

    // Cleanup runs on logout (userId becomes undefined) or when a different
    // user logs in: close this connection, so it doesn't stay open
    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [userId]);

  return <SocketContext value={socket}>{children}</SocketContext>;
};

export default SocketProvider;
