import { NexaButtonGroup } from "../button-group/button-group";
import { INPUT_GROUP } from "../input-group/context";
import { IN_TOOLBAR } from "../toolbar/context";

/**
 * A panel that opens from a toolbar or an input group is not a part of it: its
 * buttons and fields don't follow the size and look of the group.
 */
export const FRESH_CONTEXT = [
  { provide: NexaButtonGroup, useValue: null },
  { provide: INPUT_GROUP, useValue: null },
  { provide: IN_TOOLBAR, useValue: false },
];
