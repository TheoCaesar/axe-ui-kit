import { Component } from "@angular/core";
import { NEXA_NAVBAR } from "@nexa-ui/angular";

@Component({
  selector: "demo-navbar-scrolling",
  imports: [...NEXA_NAVBAR],
  template: `
    <div style="height: 240px; overflow-y: auto" tabindex="0" role="region" aria-label="A small page">
      <header
        nexaNavbar
        position="sticky"
        variant="blurred"
        hideOnScroll
        elevateOnScroll
        collapseBelow="never"
      >
        <span nexaNavbarBrand>Acme</span>
        <nav nexaNavbarNav aria-label="Main">
          <li><a nexaNavbarLink href="#home" active>Home</a></li>
        </nav>
      </header>
      @for (i of rows; track i) {
        <p style="padding-inline: 16px">Scroll down, and up again.</p>
      }
    </div>
  `,
})
export default class NavbarScrollingDemo {
  readonly rows = Array.from({ length: 15 }, (_, i) => i);
}
