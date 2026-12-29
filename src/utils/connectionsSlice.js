import { createSlice } from "@reduxjs/toolkit";

const connectionsSlice = createSlice({
  name: "connections",
  initialState: null,
  reducers: {
    addConnections: (state, action) => action.payload,
    removeConnections: () => null,
    // A new message I sent or received (live, from the socket).
    // action.payload is { message, myId }.
    // Redux Toolkit uses Immer: we write it like a change to state, and Immer
    // turns it into a new, copied state, so this is still an immutable update.
    addLatestMessage: (state, action) => {
      const { message, myId } = action.payload;
      const isMine = message.fromUserId === myId;
      // The other person: who I sent it to, or who sent it to me
      const otherId = isMine ? message.toUserId : message.fromUserId;

      const index = state?.findIndex((c) => c._id === otherId) ?? -1;
      if (index === -1) {
        return;
      }
      const connection = state[index];

      // The card's preview line, with the same fields the backend sends
      connection.lastMessage = {
        text: message.text,
        fromUserId: message.fromUserId,
        createdAt: message.createdAt,
      };
      // Only messages to me are unread (not ones I sent from another tab)
      if (!isMine) {
        connection.unreadCount = (connection.unreadCount || 0) + 1;
      }

      // Move them to the top, like the backend's newest-first order:
      // splice(index, 1) takes them out, unshift puts them at the front
      state.splice(index, 1);
      state.unshift(connection);
    },
  },
});

export const { addConnections, removeConnections, addLatestMessage } =
  connectionsSlice.actions;

export default connectionsSlice.reducer;
