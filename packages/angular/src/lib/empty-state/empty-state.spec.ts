import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_EMPTY_STATE } from "./empty-state";

@Component({
  imports: [NEXA_EMPTY_STATE],
  template: `
    <nexa-empty-state emptyTitle="No projects yet" headingLevel="2">
      Make one.<button nexaEmptyStateAction>New</button>
    </nexa-empty-state>
    <nexa-empty-state kind="search" announce><b nexaEmptyStateIcon>!</b></nexa-empty-state>
    <nexa-empty-state hideIcon />
  `,
})
class Host {}

describe("NexaEmptyState", () => {
  it("renders its parts, another icon or none", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [first, custom, bare] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll("nexa-empty-state"),
    );
    const title = first?.querySelector("[role=heading]");
    expect(title?.textContent?.trim()).toBe("No projects yet");
    expect(title?.getAttribute("aria-level")).toBe("2");
    expect(first?.querySelector(".nexa-empty-state__description")?.textContent?.trim()).toBe("Make one.");
    expect(first?.querySelector(".nexa-empty-state__actions button")).not.toBeNull();
    expect(first?.querySelector(".nexa-empty-state__icon--default path")).not.toBeNull();
    expect(first?.getAttribute("role")).toBeNull();

    expect(custom?.getAttribute("role")).toBe("status");
    expect(custom?.querySelector(".nexa-empty-state__icon b")).not.toBeNull();
    expect(custom?.querySelector(".nexa-empty-state__icon--default")).toBeNull();
    expect(bare?.querySelector(".nexa-empty-state__icon")).toBeNull();
  });
});
