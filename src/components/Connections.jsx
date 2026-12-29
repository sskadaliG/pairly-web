import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";
import UserCard from "./UserCard";
import { addConnections, incrementUnread } from "../utils/connectionsSlice";
import { BASE_URL } from "../utils/constants";
import { useSocket } from "../utils/socketContext";
import { formatPreviewTime } from "../utils/time";

// One line under the card: "You: See you then!   10:42 AM"
const MessagePreview = ({ lastMessage, myId, hasUnread }) => {
  if (!lastMessage) {
    return (
      <p className="w-full text-sm text-base-content/50">No messages yet</p>
    );
  }

  const isMine = lastMessage.fromUserId === myId;
  return (
    <div
      className={
        "flex w-full items-baseline gap-2 text-sm " +
        // Bold when they've sent something I haven't read, like an unread email
        (hasUnread ? "font-semibold" : "text-base-content/70")
      }
    >
      {/* truncate: one line, cut off with "..." when it's too long.
          min-w-0 lets it shrink inside the flex row, or it would push the time out. */}
      <span className="min-w-0 flex-1 truncate" title={lastMessage.text}>
        {isMine && "You: "}
        {lastMessage.text}
      </span>
      {/* shrink-0: the time always stays whole */}
      <time className="shrink-0 text-xs" dateTime={lastMessage.createdAt}>
        {formatPreviewTime(lastMessage.createdAt)}
      </time>
    </div>
  );
};

const Connections = () => {
  const dispatch = useDispatch();
  const connections = useSelector((store) => store.connections);
  const [error, setError] = useState("");
  const myId = useSelector((store) => store.user?._id);
  const socket = useSocket();

  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const res = await axios.get(BASE_URL + "/user/connections", {
          withCredentials: true,
        });
        dispatch(addConnections(res.data.data));
      } catch (err) {
        console.log("error", err);
        setError(err.response?.data?.message || err.message);
      }
    };

    // Always refetch so newly accepted connections show up
    fetchConnections();
  }, [dispatch]);

  // While this page is open, a message sent to me adds 1 to that person's badge.
  // (Reading happens on the chat page, and coming back here refetches the counts.)
  useEffect(() => {
    if (!socket) {
      return;
    }
    const handleNewMessage = (message) => {
      // Skip messages I sent myself, e.g. from another tab
      if (message.toUserId === myId) {
        dispatch(incrementUnread(message.fromUserId));
      }
    };
    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, myId, dispatch]);

  if (!connections) {
    return (
      <div className="flex flex-1 items-center justify-center">
        {error ? (
          <div role="alert" className="alert alert-error">
            <span>{error}</span>
          </div>
        ) : (
          <span className="loading loading-spinner loading-lg"></span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-6 p-6">
      <h1 className="text-2xl font-semibold">Connections</h1>

      {connections.length === 0 ? (
        <p className="text-lg">No connections yet.</p>
      ) : (
        <div className="flex flex-wrap justify-center gap-6">
          {connections.map((connection) => (
            <UserCard key={connection._id} user={connection}>
              <MessagePreview
                lastMessage={connection.lastMessage}
                myId={myId}
                hasUnread={connection.unreadCount > 0}
              />
              <Link to={"/chat/" + connection._id} className="btn btn-primary">
                Message
                {/* Only shown when they've sent messages I haven't read */}
                {connection.unreadCount > 0 && (
                  <span className="badge badge-sm badge-secondary">
                    {connection.unreadCount} new
                  </span>
                )}
              </Link>
            </UserCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default Connections;
