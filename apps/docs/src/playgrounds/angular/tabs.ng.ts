import { Component } from "@angular/core";
import { NEXA_TABS } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-tabs",
  imports: [NEXA_TABS],
  template: `
    <nexa-tabs
      value="profile"
      [variant]="args().variant"
      [size]="args().size"
      [radius]="args().radius"
      [orientation]="args().orientation"
      [activationMode]="args().activationMode"
      [fitted]="args().fitted"
      [loop]="args().loop"
    >
      <div nexaTabList aria-label="Account">
        <button nexaTab value="profile">Profile</button>
        <button nexaTab value="password">Password</button>
        <button nexaTab value="billing" disabled>Billing</button>
      </div>
      <div nexaTabPanel value="profile">Your name, photo and bio.</div>
      <div nexaTabPanel value="password">Change your password here.</div>
      <div nexaTabPanel value="billing">Your invoices.</div>
    </nexa-tabs>
  `,
})
export default class PlayTabs extends Play {}
