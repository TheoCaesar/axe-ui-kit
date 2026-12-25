import { InjectionToken } from "@angular/core";

/** True inside a toolbar, which has the arrow keys. In a file of its own: the toggle group needs it too. */
export const IN_TOOLBAR = new InjectionToken<boolean>("nexa-toolbar");
