import { Component } from "@angular/core";
import { NexaBarChart } from "@nexa-ui/angular";

@Component({
  selector: "demo-bar-chart-answers",
  imports: [NexaBarChart],
  template: `<nexa-bar-chart
    label="What customers say"
    [data]="rows"
    x="question"
    [series]="series"
    stack="percent"
  />`,
})
export default class Answers {
  readonly rows = [
    { question: "Easy to use", agree: 62, neutral: 23, disagree: 15 },
    { question: "Fast enough", agree: 48, neutral: 30, disagree: 22 },
    { question: "Good support", agree: 71, neutral: 18, disagree: 11 },
  ];
  readonly series = [
    { key: "agree", label: "Agree", color: "success" },
    { key: "neutral", label: "Neutral", color: "neutral" },
    { key: "disagree", label: "Disagree", color: "danger" },
  ];
}
