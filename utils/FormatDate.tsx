type DateInput = Date | string | undefined;

const toDate = (value: DateInput): Date | null => {
  if (!value) return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

export const formatDate = (value: DateInput) => {
  const date = toDate(value);
  if (!date) return "Invalid Date";

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const formatDateInDay = (value: DateInput) => {
  const date = toDate(value);
  if (!date) return "Invalid Date";

  return date.toLocaleString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};