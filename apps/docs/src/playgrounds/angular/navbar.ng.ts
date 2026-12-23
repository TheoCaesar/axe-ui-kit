import { Component } from "@angular/core";
import { NEXA_NAVBAR, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-navbar",
  imports: [NEXA_NAVBAR, NexaButton],
  template: `
    <header
      nexaNavbar
      [variant]="args().variant"
      [linkStyle]="args().linkStyle"
      [size]="args().size"
      [collapseBelow]="args().collapseBelow"
      [bordered]="args().bordered"
    >
      <a nexaNavbarBrand href="#">Acme</a>
      <nav nexaNavbarNav aria-label="Main">
        <li><a nexaNavbarLink href="#home" active>Home</a></li>
        <li><a nexaNavbarLink href="#docs">Docs</a></li>
        <li><a nexaNavbarLink href="#pricing">Pricing</a></li>
      </nav>
      <div nexaNavbarActions><button nexaButton size="sm">Sign in</button></div>
    </header>
  `,
})
export default class PlayNavbar extends Play {}
