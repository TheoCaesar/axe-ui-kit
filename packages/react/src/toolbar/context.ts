import { createContext } from "react";

/** True inside a Toolbar, which has the arrow keys. In a file of its own: ToggleGroup needs it too. */
export const ToolbarContext = createContext(false);
