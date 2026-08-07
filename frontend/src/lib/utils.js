const startOfDay = (value) => {
  const date = new Date(value);
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
};

export function formatMessageTime(date) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isSameCalendarDay(a, b) {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

export function formatMessageDateLabel(value) {
  const messageDay = startOfDay(value);
  const today = startOfDay(new Date());

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (messageDay.getTime() === today.getTime()) {
    return "Today";
  }

  if (messageDay.getTime() === yesterday.getTime()) {
    return "Yesterday";
  }

  const sameYear =
    messageDay.getFullYear() === today.getFullYear();

  return messageDay.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

export function formatConversationTime(value) {
  if (!value) return "";

  const date = new Date(value);
  const messageDay = startOfDay(date);
  const today = startOfDay(new Date());

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (messageDay.getTime() === today.getTime()) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (messageDay.getTime() === yesterday.getTime()) {
    return "Yesterday";
  }

  const dayDiff = Math.floor(
    (today.getTime() - messageDay.getTime()) /
      86400000,
  );

  if (dayDiff < 7) {
    return date.toLocaleDateString([], {
      weekday: "short",
    });
  }

  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}
