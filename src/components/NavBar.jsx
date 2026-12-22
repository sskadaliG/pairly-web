import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { removeUser } from "../utils/userSlice";
import { removeFeed } from "../utils/feedSlice";
import { removeRequests } from "../utils/requestsSlice";
import { removeConnections } from "../utils/connectionsSlice";
import { BASE_URL } from "../utils/constants";
import { hasPhoto, getInitial } from "../utils/photo";
import { useSocket } from "../utils/socketContext";
import useTheme from "../hooks/useTheme";

// daisyUI dropdowns stay open while focused, so blur to close after a click
const closeDropdown = () => document.activeElement?.blur();

const NavBar = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const socket = useSocket();
  const [unreadCount, setUnreadCount] = useState(0);

  // Keep the badge live: the backend sends { count } whenever my unread total
  // changes (a new message, or I read a chat), in every tab
  useEffect(() => {
    if (!socket) {
      return;
    }
    const handleUnreadCount = ({ count }) => setUnreadCount(count);
    socket.on("unreadCount", handleUnreadCount);

    // The backend also sends the count right after connecting, but that can arrive
    // before this listener exists (the socket reaches us a moment after it connects).
    // So ask once now; after a reconnect, the listener is already here for it.
    const fetchUnreadCount = async () => {
      try {
        const res = await axios.get(BASE_URL + "/user/unread-count", {
          withCredentials: true,
        });
        setUnreadCount(res.data.data.count);
      } catch (err) {
        // Not important enough to show an error; the badge just stays as it was
        console.log("error", err);
      }
    };
    fetchUnreadCount();

    return () => {
      socket.off("unreadCount", handleUnreadCount);
    };
  }, [socket]);

  // Big numbers would stretch the badge, so cap what's shown
  const unreadLabel = unreadCount > 9 ? "9+" : unreadCount;

  const handleLogout = async () => {
    closeDropdown();
    try {
      await axios.post(BASE_URL + "/logout", {}, { withCredentials: true });
      dispatch(removeUser());
      dispatch(removeFeed());
      dispatch(removeRequests());
      dispatch(removeConnections());
      navigate("/login");
    } catch (err) {
      console.log("error", err);
    }
  };

  return (
    <div className="navbar bg-linear-to-r from-primary to-secondary text-primary-content shadow-md">
      <div className="flex-1">
        <Link
          to="/"
          className="btn btn-ghost ml-1 text-2xl font-bold tracking-tight text-primary-content"
        >
          Pairly
        </Link>
      </div>
      <div className="mr-4 flex items-center gap-3">
        <label
          className="swap swap-rotate btn btn-ghost btn-circle"
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          <input type="checkbox" checked={isDark} onChange={toggleTheme} />
          {/* Sun: shown in light mode */}
          <svg
            className="swap-off h-6 w-6 fill-current"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
          >
            <path d="M5.64,17l-.71.71a1,1,0,0,0,0,1.41,1,1,0,0,0,1.41,0l.71-.71A1,1,0,0,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7.05a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29,1,1,0,0,0,0-1.41l-.71-.71A1,1,0,0,0,4.93,6.34Zm12,.29a1,1,0,0,0,.7-.29l.71-.71a1,1,0,1,0-1.41-1.41L17,5.64a1,1,0,0,0,0,1.41A1,1,0,0,0,17.66,7.34ZM21,11H20a1,1,0,0,0,0,2h1a1,1,0,0,0,0-2Zm-9,8a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V20A1,1,0,0,0,12,19ZM18.36,17A1,1,0,0,0,17,18.36l.71.71a1,1,0,0,0,1.41,0,1,1,0,0,0,0-1.41ZM12,6.5A5.5,5.5,0,1,0,17.5,12,5.51,5.51,0,0,0,12,6.5Zm0,9A3.5,3.5,0,1,1,15.5,12,3.5,3.5,0,0,1,12,15.5Z" />
          </svg>
          {/* Moon: shown in dark mode */}
          <svg
            className="swap-on h-6 w-6 fill-current"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
          >
            <path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,22,14.05,1,1,0,0,0,21.64,13Zm-9.5,6.69A8.14,8.14,0,0,1,7.08,5.22v.27A10.15,10.15,0,0,0,17.22,15.63a9.79,9.79,0,0,0,2.1-.22A8.11,8.11,0,0,1,12.14,19.73Z" />
          </svg>
        </label>
        {user && (
          <>
            <p>Welcome, {user.firstName}</p>
            <div className="dropdown dropdown-end">
              {/* indicator lets the badge sit on the avatar's corner */}
              <div className="indicator">
                {unreadCount > 0 && (
                  <span className="indicator-item badge badge-sm badge-secondary">
                    {unreadLabel}
                  </span>
                )}
                <div
                  tabIndex={0}
                  role="button"
                  className={
                    "btn btn-ghost btn-circle avatar" +
                    (hasPhoto(user.photoURL) ? "" : " avatar-placeholder")
                  }
                >
                  {hasPhoto(user.photoURL) ? (
                    <div className="w-10 rounded-full">
                      <img alt="User photo" src={user.photoURL} />
                    </div>
                  ) : (
                    <div className="w-10 rounded-full bg-base-100 text-primary">
                      <span className="text-lg">
                        {getInitial(user.firstName)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <ul
                tabIndex={-1}
                className="menu menu-sm dropdown-content bg-base-100 text-base-content rounded-box z-1 mt-3 w-52 p-2 shadow"
              >
                <li>
                  <Link to="/profile" onClick={closeDropdown}>
                    Edit profile
                  </Link>
                </li>
                <li>
                  <Link to="/profile/password" onClick={closeDropdown}>
                    Edit Password
                  </Link>
                </li>
                <li>
                  <Link to="/connections" onClick={closeDropdown}>
                    Connections
                    {unreadCount > 0 && (
                      <span className="badge badge-sm badge-secondary">
                        {unreadLabel}
                      </span>
                    )}
                  </Link>
                </li>
                <li>
                  <Link to="/requests" onClick={closeDropdown}>
                    Requests
                  </Link>
                </li>
                <li>
                  <button onClick={handleLogout}>Logout</button>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NavBar;
