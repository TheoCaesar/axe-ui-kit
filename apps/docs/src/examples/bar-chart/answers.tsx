import { BarChart } from "@nexa-ui/react";

const rows = [
  { question: "Easy to use", agree: 62, neutral: 23, disagree: 15 },
  { question: "Fast enough", agree: 48, neutral: 30, disagree: 22 },
  { question: "Good support", agree: 71, neutral: 18, disagree: 11 },
];
const series = [
  { key: "agree", label: "Agree", color: "success" },
  { key: "neutral", label: "Neutral", color: "neutral" },
  { key: "disagree", label: "Disagree", color: "danger" },
];

export default function Answers() {
  return <BarChart label="What customers say" data={rows} x="question" series={series} stack="percent" />;
}
