import { Component } from "@angular/core";
import { NEXA_NAVBAR, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-navbar-small-screen",
  imports: [...NEXA_NAVBAR, NexaButton],
  template: `
    <div style="max-width: 360px">
      <header nexaNavbar [open]="true">
        <a nexaNavbarBrand href="#">Acme</a>
        <nav nexaNavbarNav aria-label="Main">
          <li><a nexaNavbarLink href="#home" active>Home</a></li>
          <li><a nexaNavbarLink href="#docs">Docs</a></li>
          <li><a nexaNavbarLink href="#pricing">Pricing</a></li>
        </nav>
        <div nexaNavbarActions><button nexaButton size="sm">Sign in</button></div>
      </header>
    </div>
  `,
})
export default class NavbarSmallScreenDemo {}
