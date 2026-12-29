// A short time for message previews, like most chat apps:
// today -> "10:42 AM", yesterday -> "Yesterday", earlier -> "Dec 27"
export const formatPreviewTime = (date) => {
  const sent = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  // toDateString() is the date without the time, e.g. "Tue Dec 29 2026",
  // so equal strings mean the same calendar day
  if (sent.toDateString() === today.toDateString()) {
    return sent.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  if (sent.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }
  return sent.toLocaleDateString([], { month: "short", day: "numeric" });
};
