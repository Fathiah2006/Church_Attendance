export function pad(n: number) {
  return n < 10 ? "0" + n : "" + n;
}

export function fmtDate(d: Date) {
  const months = [
    "Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec",
  ];
  return months[d.getMonth()] + " " + d.getDate();
}

export function monthLabel(year: number, month: number) {
  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];
  return months[month] + " " + year;
}

export const MONTH_NAMES_SHORT = [
  "Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec",
];

export function getSundaysOfMonth(year: number, month: number): Date[] {
  const sundays: Date[] = [];
  const d = new Date(year, month, 1);
  while (d.getMonth() === month) {
    if (d.getDay() === 0) sundays.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return sundays;
}

export function monthKey(year: number, month: number) {
  return year + "-" + pad(month + 1);
}

export function dateKey(d: Date) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}
