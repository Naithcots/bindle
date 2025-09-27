export const intervals = [
  [1000 * 60, 1000], // every second for a minute
  [1000 * 60 * 60, 1000 * 60], // every minute for an hour
  [1000 * 60 * 60 * 24, 1000 * 60 * 60], // every hour for a day
];

export const relativeTime = new Intl.RelativeTimeFormat("en-US", {
  localeMatcher: "best fit",
  numeric: "auto",
  style: "short",
});

export const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "2-digit",
  day: "2-digit",
  year: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export const shortTime = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
});

export const getFormattedDate = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff < 1000) {
    return "now";
  }

  const seconds = Math.round(diff / 1000);

  if (seconds < 60) {
    return relativeTime.format(seconds * -1, "seconds");
  }

  const minutes = Math.round(diff / (1000 * 60));
  if (minutes < 60) {
    return relativeTime.format(minutes * -1, "minute");
  }

  const hours = Math.round(diff / (1000 * 60 * 60));
  if (hours < 24) {
    return relativeTime.format(hours * -1, "hours");
  }

  return shortDate.format(date);
};
