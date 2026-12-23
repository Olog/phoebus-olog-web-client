import dayjs from "dayjs";

const startOfWeek = (today) => today.subtract((today.day() + 6) % 7, "day");

const getBuckets = (today) => {
  const thisWeek = startOfWeek(today);
  const thisMonth = today.startOf("month");
  const previousMonths = Array.from({ length: 11 }, (_, i) => {
    const start = thisMonth.subtract(i + 1, "month");
    return { label: start.format("MMMM"), start };
  });
  return [
    { label: "Today", start: today },
    { label: "Yesterday", start: today.subtract(1, "day") },
    { label: "This week", start: thisWeek },
    { label: "Last week", start: thisWeek.subtract(1, "week") },
    { label: "This month", start: thisMonth },
    ...previousMonths
  ];
};

export const getDateBucket = (date, now = dayjs()) => {
  const d = dayjs(date);
  const bucket = getBuckets(now.startOf("day")).find(
    ({ start }) => !d.isBefore(start)
  );
  return bucket?.label ?? "Older";
};

export const formatHumanDate = (date, now = dayjs()) => {
  const d = dayjs(date);
  const today = now.startOf("day");
  const time = d.format("HH:mm");
  if (!d.isBefore(today)) {
    return `Today ${time}`;
  }
  if (!d.isBefore(today.subtract(1, "day"))) {
    return `Yesterday ${time}`;
  }
  if (!d.isBefore(today.subtract(6, "day"))) {
    return `${d.format("dddd")} ${time}`;
  }
  if (d.isSame(now, "year")) {
    return `${d.format("D MMM")} ${time}`;
  }
  return `${d.format("D MMM YYYY")} ${time}`;
};

export const formatFullDate = (date) =>
  dayjs(date).format("YYYY-MM-DD HH:mm:ss");
