import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { AvatarStatus } from "@nexa-ui/core";
import { NEXA_AVATAR } from "./avatar";

@Component({
  imports: [NEXA_AVATAR],
  template: `
    <nexa-avatar id="a" name="Ada Lovelace" color="info" [src]="src()" [status]="status()" />
    <nexa-avatar id="b" />
    <nexa-avatar id="c" name="Design team"><span nexaAvatarFallback class="custom">★</span></nexa-avatar>
    <nexa-avatar-group [max]="3" size="sm" aria-label="Team">
      @for (n of names; track n) {
        <nexa-avatar [name]="n" />
      }
    </nexa-avatar-group>
  `,
})
class Host {
  readonly src = signal<string | undefined>(undefined);
  readonly status = signal<AvatarStatus | null>(null);
  readonly names = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Linus Torvalds"];
}

describe("NexaAvatar", () => {
  const byId = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`#${id}`);

  it("shows initials and is one image named after the person", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const a = byId(fixture.nativeElement, "a");
    expect(a?.getAttribute("role")).toBe("img");
    expect(a?.getAttribute("aria-label")).toBe("Ada Lovelace");
    expect(a?.textContent?.trim()).toBe("AL");
    expect(a?.classList.contains("nexa-avatar--info")).toBe(true);
  });

  it("shows the image once loaded and falls back on error", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.src.set("/ada.jpg");
    fixture.detectChanges();
    const a = byId(fixture.nativeElement, "a");
    const img = a?.querySelector("img");
    expect(img?.hidden).toBe(true);
    expect(img?.getAttribute("alt")).toBe("");

    img?.dispatchEvent(new Event("load"));
    fixture.detectChanges();
    expect(a?.querySelector("img")?.hidden).toBe(false);
    expect(a?.querySelector(".nexa-avatar__initials")).toBeNull();

    fixture.componentInstance.src.set("/broken.jpg");
    fixture.detectChanges();
    a?.querySelector("img")?.dispatchEvent(new Event("error"));
    fixture.detectChanges();
    expect(a?.querySelector("img")).toBeNull();
    expect(a?.querySelector(".nexa-avatar__initials")?.textContent).toBe("AL");
  });

  it("falls back to an icon or custom content, and adds the status", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.status.set("online");
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(byId(root, "b")?.querySelector(".nexa-avatar__icon")).not.toBeNull();
    expect(byId(root, "b")?.getAttribute("aria-hidden")).toBe("true");
    expect(byId(root, "c")?.querySelector(".custom")).not.toBeNull();
    expect(byId(root, "c")?.querySelector(".nexa-avatar__initials")).toBeNull();
    expect(byId(root, "a")?.getAttribute("aria-label")).toBe("Ada Lovelace, online");
    expect(byId(root, "a")?.querySelector(".nexa-avatar__status--online")).not.toBeNull();
  });
});

describe("NexaAvatarGroup", () => {
  it("hides avatars past max and shows +N, passing size down", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const group = (fixture.nativeElement as HTMLElement).querySelector("nexa-avatar-group");
    expect(group?.getAttribute("role")).toBe("group");
    const avatars = Array.from(group?.querySelectorAll<HTMLElement>("nexa-avatar") ?? []);
    expect(avatars.map((a) => a.hidden)).toEqual([false, false, true, true]);
    expect(avatars[0]?.classList.contains("nexa-avatar--sm")).toBe(true);
    const surplus = group?.querySelector('[aria-label="2 more"]');
    expect(surplus?.textContent?.trim()).toBe("+2");
  });
});
