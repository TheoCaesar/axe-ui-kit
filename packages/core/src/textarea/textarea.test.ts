import { describe, expect, it } from "vitest";
import {
  autoResizeTextarea,
  getTextareaAutoHeight,
  getTextareaClassName,
  getTextareaCountText,
  getTextareaIds,
  getTextareaNativeAttributes,
} from "./textarea";

const ids = getTextareaIds("t");

describe("getTextareaClassName", () => {
  it("builds BEM classes", () => {
    expect(getTextareaClassName()).toBe(
      "nexa-textarea nexa-textarea--outline nexa-textarea--md nexa-textarea--resize-vertical",
    );
    expect(getTextareaClassName({ variant: "filled", resize: "both", invalid: true, fullWidth: true })).toBe(
      "nexa-textarea nexa-textarea--filled nexa-textarea--md nexa-textarea--resize-both nexa-textarea--invalid nexa-textarea--full-width",
    );
  });

  it("turns the drag handle off while auto-resizing", () => {
    expect(getTextareaClassName({ autoResize: true, resize: "both" })).toBe(
      "nexa-textarea nexa-textarea--outline nexa-textarea--md nexa-textarea--resize-none nexa-textarea--auto-resize",
    );
  });
});

describe("getTextareaNativeAttributes", () => {
  it("links helper/error and the counter", () => {
    expect(getTextareaNativeAttributes({}, ids)).toEqual({
      id: "t-textarea",
      disabled: false,
      readOnly: false,
      required: false,
    });
    expect(
      getTextareaNativeAttributes({ showCount: true }, ids, { helperText: true, count: true })[
        "aria-describedby"
      ],
    ).toBe("t-helper t-count");
    const invalid = getTextareaNativeAttributes({ invalid: true }, ids, {
      helperText: true,
      errorText: true,
    });
    expect(invalid["aria-describedby"]).toBe("t-error");
    expect(invalid["aria-invalid"]).toBe("true");
  });

  it("counts characters against maxLength", () => {
    expect(getTextareaCountText("hello", 100)).toBe("5 / 100");
    expect(getTextareaCountText(null, 10)).toBe("0 / 10");
    expect(getTextareaCountText("x", undefined)).toBeNull();
  });
});

describe("getTextareaAutoHeight", () => {
  // 20px lines, 8px padding top and bottom, 1px borders.
  const base = { lineHeight: 20, paddingBlock: 16, borderBlock: 2 };

  it("never goes below minRows", () => {
    expect(getTextareaAutoHeight({ ...base, scrollHeight: 36 }, 3)).toEqual({
      height: 78,
      overflowY: "hidden",
    });
  });

  it("follows the content in between", () => {
    expect(getTextareaAutoHeight({ ...base, scrollHeight: 116 }, 2, 10)).toEqual({
      height: 118,
      overflowY: "hidden",
    });
  });

  it("stops at maxRows and turns on scrolling", () => {
    expect(getTextareaAutoHeight({ ...base, scrollHeight: 416 }, 2, 5)).toEqual({
      height: 118,
      overflowY: "auto",
    });
  });

  it("has no upper limit by default", () => {
    expect(getTextareaAutoHeight({ ...base, scrollHeight: 1016 }).height).toBe(1018);
  });
});

describe("autoResizeTextarea", () => {
  it("measures, then writes height and overflow", () => {
    const el = { scrollHeight: 76, style: { height: "200px", overflowY: "" } };
    const style = {
      lineHeight: "20px",
      fontSize: "16px",
      paddingTop: "8px",
      paddingBottom: "8px",
      borderTopWidth: "1px",
      borderBottomWidth: "1px",
    };
    expect(autoResizeTextarea(el, style, 2, 4)).toEqual({ height: 78, overflowY: "hidden" });
    expect(el.style).toEqual({ height: "78px", overflowY: "hidden" });
  });

  it("falls back to 1.5 × font-size for line-height: normal", () => {
    const el = { scrollHeight: 0, style: { height: "", overflowY: "" } };
    const style = {
      lineHeight: "normal",
      fontSize: "16px",
      paddingTop: "0px",
      paddingBottom: "0px",
      borderTopWidth: "0px",
      borderBottomWidth: "0px",
    };
    expect(autoResizeTextarea(el, style, 3).height).toBe(72);
  });
});
