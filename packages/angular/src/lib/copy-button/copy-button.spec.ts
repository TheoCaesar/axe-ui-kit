import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaCopyButton } from "./copy-button";

@Component({
  imports: [NexaCopyButton],
  template: `<button nexaCopyButton copyValue="pnpm add" timeout="200" (copied)="text = $event"></button>
    <button nexaCopyButton iconOnly copyValue="x" [labels]="{ copy: 'Copy the link' }"></button>`,
})
class Host {
  text = "";
}

it("NexaCopyButton copies, says so, and goes back", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const [button, icon] = root.querySelectorAll("button");
  const news = root.querySelector("[role=status]")!;
  expect(button!.textContent.trim()).toBe("Copy");
  expect(icon!.getAttribute("aria-label")).toBe("Copy the link");
  expect(news.previousElementSibling).toBe(button);
  button!.click();
  await vi.waitFor(() => expect(news.textContent).toBe("Copied"));
  expect(writeText).toHaveBeenCalledWith("pnpm add");
  expect(fixture.componentInstance.text).toBe("pnpm add");
  expect(button!.textContent.trim()).toBe("Copied");
  await vi.waitFor(() => expect(button!.textContent.trim()).toBe("Copy"));
  fixture.destroy();
  expect(document.querySelector("[role=status]")).toBeNull();
  vi.unstubAllGlobals();
});
