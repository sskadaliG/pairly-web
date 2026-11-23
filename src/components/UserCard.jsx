import { hasPhoto, getInitial } from "../utils/photo";

const UserCard = ({ user, children }) => {
  const { firstName, lastName, photoURL, age, gender, bio } = user;

  return (
    <div className="card w-80 bg-base-100 shadow-md">
      <figure>
        {hasPhoto(photoURL) ? (
          <img
            className="h-80 w-full object-cover"
            src={photoURL}
            alt={firstName + " " + lastName}
            // Stop the browser's own image dragging, so the card can be swiped
            draggable={false}
            // Only download the photo when the card is near the screen,
            // so long lists (connections, requests) don't load every photo at once
            loading="lazy"
          />
        ) : (
          <div className="flex h-80 w-full items-center justify-center bg-linear-to-br from-primary to-secondary text-9xl font-semibold text-primary-content">
            {getInitial(firstName)}
          </div>
        )}
      </figure>
      <div className="card-body">
        <h2 className="card-title">{firstName + " " + lastName}</h2>
        {(age || gender) && (
          <p className="flex-none text-sm text-base-content/70">
            {[age, gender].filter(Boolean).join(", ")}
          </p>
        )}
        <p>{bio}</p>
        {children && (
          <div className="card-actions mt-2 justify-center">{children}</div>
        )}
      </div>
    </div>
  );
};

export default UserCard;
