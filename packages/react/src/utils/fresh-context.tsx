import type { ReactNode } from "react";
import { ButtonGroupContext } from "../button-group/context";
import { InputGroupContext } from "../input-group/context";
import { ToolbarContext } from "../toolbar/context";

/**
 * A panel that opens from a Toolbar or an InputGroup is not a part of it: its
 * buttons and fields don't follow the size and look of the group.
 */
export function FreshContext({ children }: { children: ReactNode }) {
  return (
    <ButtonGroupContext value={null}>
      <InputGroupContext value={null}>
        <ToolbarContext value={false}>{children}</ToolbarContext>
      </InputGroupContext>
    </ButtonGroupContext>
  );
}
