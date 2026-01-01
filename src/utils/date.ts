const toISODate = (date: Date): string => date.toISOString().slice(0, 10);

export const todayISO = (): string => toISODate(new Date());

export const getWeekRange = (anchor: Date): { startDate: string; endDate: string } => {
  const day = anchor.getDay();
  const diffToMonday = (day + 6) % 7;
  const start = new Date(anchor);
  start.setDate(anchor.getDate() - diffToMonday);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { startDate: toISODate(start), endDate: toISODate(end) };
};
