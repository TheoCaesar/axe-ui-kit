import { Component } from "@angular/core";
import { NEXA_MENU, NEXA_NAVBAR } from "@nexa-ui/angular";

@Component({
  selector: "demo-navbar-with-menu",
  imports: [...NEXA_MENU, ...NEXA_NAVBAR],
  template: `
    <header nexaNavbar linkStyle="underline">
      <span nexaNavbarBrand>Acme</span>
      <nav nexaNavbarNav aria-label="Main" align="end">
        <li><a nexaNavbarLink href="#home" active>Home</a></li>
        <li>
          <button nexaNavbarLink type="button" [nexaMenuTrigger]="products">Products ▾</button>
          <nexa-menu #products>
            <a nexaMenuItem href="#kit">UI kit</a>
            <a nexaMenuItem href="#icons">Icons</a>
          </nexa-menu>
        </li>
      </nav>
    </header>
  `,
})
export default class NavbarWithMenuDemo {}
