import type { ButtonGroupOptions } from "@nexa-ui/core";
import { createContext } from "react";

/** In a file of its own, so that Button and ButtonGroup don't need each other. */
export const ButtonGroupContext = createContext<ButtonGroupOptions | null>(null);
