import type { InputGroupOptions } from "@nexa-ui/core";
import { createContext } from "react";

export interface InputGroupContextValue {
  options: InputGroupOptions;
  /** For the field that the label belongs to. */
  id: string;
  /** Id of the label, when there is one. */
  labelId?: string;
  describedBy?: string;
}
/** In a file of its own, so that Input and InputGroup don't need each other. */
export const InputGroupContext = createContext<InputGroupContextValue | null>(null);
