import { addDays, getToday, getWeekday } from "@nexa-ui/core";
import { Calendar } from "@nexa-ui/react";

const today = getToday();
const isWeekend = (date: string) => [0, 6].includes(getWeekday(date));

export default function Limits() {
  return <Calendar min={today} max={addDays(today, 60)} isDateDisabled={isWeekend} />;
}
