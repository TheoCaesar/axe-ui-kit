import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FormField } from "./form-field";

afterEach(cleanup);

describe("<FormField>", () => {
  it("links the label and the text to the control", () => {
    render(
      <FormField label="Country" helperText="Where you live" required>
        <input aria-describedby="more" />
      </FormField>,
    );
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Country" });
    expect(input.required).toBe(true);
    const [helper, own] = input.getAttribute("aria-describedby")!.split(" ");
    expect(document.getElementById(helper!)!.textContent).toBe("Where you live");
    expect(own).toBe("more");
  });

  it("shows the error in place of the hint", () => {
    render(
      <FormField label="Country" helperText="Hint" errorText="Choose one" invalid>
        <select id="mine" />
      </FormField>,
    );
    const select = screen.getByRole("combobox", { name: "Country" });
    expect(select.id).toBe("mine");
    expect(select.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(select.getAttribute("aria-describedby")!)!.textContent).toBe("Choose one");
    expect(screen.queryByText("Hint")).toBeNull();
  });

  it("takes a function for a control deeper inside", () => {
    render(
      <FormField label="Site" optionalText="(optional)" disabled>
        {(props) => (
          <div>
            https:// <input {...props} />
          </div>
        )}
      </FormField>,
    );
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Site (optional)" }).disabled).toBe(true);
  });

  it("names a group of controls", () => {
    render(
      <FormField label="Birthday" helperText="Day and month" group>
        <input aria-label="Day" />
        <input aria-label="Month" />
      </FormField>,
    );
    const group = screen.getByRole("group", { name: "Birthday" });
    expect(document.getElementById(group.getAttribute("aria-describedby")!)!.textContent).toBe(
      "Day and month",
    );
    expect(screen.getByRole("textbox", { name: "Month" }).id).toBe("");
  });
});
