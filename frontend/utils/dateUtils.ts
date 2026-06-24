import { format, isToday, isYesterday, parseISO, formatDistanceToNow } from "date-fns";

export const formatMessageTime = (dateString: string | null): string => {
  if (!dateString) return "";
  try {
    const date = parseISO(dateString);
    return format(date, "h:mm a");
  } catch (e) {
    return "";
  }
};

export const formatChatTimestamp = (dateString: string | null): string => {
  if (!dateString) return "";
  try {
    const date = parseISO(dateString);
    if (isToday(date)) {
      return format(date, "h:mm a");
    }
    if (isYesterday(date)) {
      return "Yesterday";
    }
    // If within last 7 days, show day name
    const diffTime = Math.abs(new Date().getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 7) {
      return format(date, "EEEE");
    }
    return format(date, "MMM d, yyyy");
  } catch (e) {
    return "";
  }
};

export const formatLastSeen = (dateString: string | null): string => {
  if (!dateString) return "Offline";
  try {
    const date = parseISO(dateString);
    return `Last seen ${formatDistanceToNow(date, { addSuffix: true })}`;
  } catch (e) {
    return "Offline";
  }
};
