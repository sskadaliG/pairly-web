import { createSlice } from "@reduxjs/toolkit";

const connectionsSlice = createSlice({
  name: "connections",
  initialState: null,
  reducers: {
    addConnections: (state, action) => action.payload,
    removeConnections: () => null,
    // A new message from this connection (action.payload is their user ID).
    // Redux Toolkit uses Immer: we write it like a change to state, and Immer
    // turns it into a new, copied state, so this is still an immutable update.
    incrementUnread: (state, action) => {
      const connection = state?.find((c) => c._id === action.payload);
      if (connection) {
        connection.unreadCount = (connection.unreadCount || 0) + 1;
      }
    },
  },
});

export const { addConnections, removeConnections, incrementUnread } =
  connectionsSlice.actions;

export default connectionsSlice.reducer;
