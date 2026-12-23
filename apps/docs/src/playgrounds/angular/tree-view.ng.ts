import { Component } from "@angular/core";
import { NexaTreeView } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-tree-view",
  imports: [NexaTreeView],
  template: `
    <nexa-tree-view
      ariaLabel="Files"
      style="width: min(20rem, 100%); min-height: 14rem"
      [items]="files"
      [expanded]="['src']"
      [size]="args().size"
      [guides]="args().guides"
      [checkable]="args().checkable"
      [cascade]="args().cascade"
      [selection]="args().selection"
      [expandOn]="args().expandOn"
      [query]="args().query"
    />
  `,
})
export default class PlayTreeView extends Play {
  readonly files = [
    {
      value: "src",
      label: "src",
      icon: "M3 6h6l2 2h10v11H3z",
      children: [
        { value: "app", label: "App.tsx", icon: "M14 3H6v18h12V7zM14 3v4h4" },
        { value: "button", label: "Button.tsx", icon: "M14 3H6v18h12V7zM14 3v4h4" },
        { value: "secrets", label: "secrets.ts", icon: "M14 3H6v18h12V7zM14 3v4h4", disabled: true },
      ],
    },
    {
      value: "public",
      label: "public",
      icon: "M3 6h6l2 2h10v11H3z",
      children: [{ value: "logo", label: "logo.svg", icon: "M14 3H6v18h12V7zM14 3v4h4" }],
    },
    { value: "readme", label: "README.md", icon: "M14 3H6v18h12V7zM14 3v4h4" },
  ];
}
