import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_LIST } from "./list";

@Component({
  imports: [NEXA_LIST],
  template: `
    <ul nexaList variant="outline" divided>
      <li nexaListItem description="Admin">
        <i nexaListStart></i>Ada<span nexaListEnd>2 min</span><button nexaListAction>More</button>
      </li>
      <li nexaListItem clickable selected (itemClick)="clicks = clicks + 1">Inbox</li>
      <li nexaListItem clickable disabled (itemClick)="clicks = clicks + 1">Spam</li>
      <li nexaListItem href="/sent">Sent</li>
      <nexa-list-group label="Team" collapsible [(open)]="open">
        <li nexaListItem>Ada</li>
        <li nexaListItem>Grace</li>
      </nexa-list-group>
    </ul>
    <ol nexaList></ol>
  `,
})
class Host {
  clicks = 0;
  readonly open = signal(false);
}

describe("NexaList", () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, host: fixture.componentInstance, root, rows: Array.from(root.querySelectorAll("li")) };
  }

  it("puts the parts of a row in place", () => {
    const { root, rows } = setup();
    expect(root.querySelector("ul")?.classList.contains("nexa-list--divided")).toBe(true);
    expect(root.querySelector("ol")?.classList.contains("nexa-list--decimal")).toBe(true);
    const text = (part: string) => rows[0]?.querySelector(`.nexa-list__${part}`)?.textContent?.trim();
    expect(text("title")).toBe("Ada");
    expect(text("description")).toBe("Admin");
    expect(text("end")).toBe("2 min");
    expect(text("action")).toBe("More");
    expect(rows[0]?.querySelector(".nexa-list__start i")).not.toBeNull();
  });

  it("has rows that are buttons and links", () => {
    const { host, rows } = setup();
    const inbox = rows[1]!.querySelector("button")!;
    expect(inbox.getAttribute("aria-current")).toBe("true");
    inbox.click();
    rows[2]!.querySelector("button")!.click();
    expect(host.clicks).toBe(1);
    expect(rows[3]!.querySelector("a")?.getAttribute("href")).toBe("/sent");
  });

  it("opens a group through [(open)]", () => {
    const { fixture, host, root } = setup();
    const group = root.querySelector("nexa-list-group")!;
    const heading = group.querySelector("button")!;
    const list = group.querySelector("ul")!;
    expect(group.getAttribute("role")).toBe("listitem");
    expect(list.children).toHaveLength(2);
    expect(heading.getAttribute("aria-expanded")).toBe("false");
    expect(heading.getAttribute("aria-controls")).toBe(list.id);
    expect(list.hidden).toBe(true);
    heading.click();
    fixture.detectChanges();
    expect(host.open()).toBe(true);
    expect(list.hidden).toBe(false);
  });
});
