import { createContext, useContext } from "react";

// Holds the app's one Socket.IO connection, so any component can use it
// without passing it down through props. null while logged out or connecting.
export const SocketContext = createContext(null);

// const socket = useSocket(); in any component inside <SocketProvider>
export const useSocket = () => useContext(SocketContext);
