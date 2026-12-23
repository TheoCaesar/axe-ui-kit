import {
  DRAWER_HANDLE_CLASS,
  DRAWER_OVERLAY_CLOSING_CLASS,
  attachSwipe,
  canStartDrawerSwipe,
  cx,
  getDrawerClassName,
  getDrawerOverlayClassName,
  getDrawerSide,
  getDrawerSwipeDirection,
  resolveDrawerOptions,
  type DrawerOptions,
} from "@nexa-ui/core";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogPanel,
  DialogTitle,
  DialogTrigger,
  useDialog,
  useDialogContext,
  type DialogCloseProps,
  type DialogContentProps,
  type DialogProps,
  type DialogTriggerProps,
} from "../dialog/dialog";
import { useLatest } from "../utils/use-latest";

/*
 * A drawer is a dialog on an edge of the screen, so most parts *are* the
 * dialog's parts under another name. Only the content differs.
 */

/**
 * Root of a drawer:
 *
 *   <Drawer>
 *     <DrawerTrigger>Open cart</DrawerTrigger>
 *     <DrawerContent placement="end" size="sm">
 *       <DrawerTitle>Your cart</DrawerTitle>
 *       <DrawerBody>…</DrawerBody>
 *       <DrawerFooter><DrawerClose>Close</DrawerClose></DrawerFooter>
 *     </DrawerContent>
 *   </Drawer>
 */
export const Drawer = Dialog;
export const DrawerTrigger = DialogTrigger;
export const DrawerTitle = DialogTitle;
export const DrawerDescription = DialogDescription;
export const DrawerBody = DialogBody;
export const DrawerFooter = DialogFooter;
export const DrawerClose = DialogClose;
export const useDrawer = useDialog;

export type DrawerProps = DialogProps;
export type DrawerTriggerProps = DialogTriggerProps;
export type DrawerCloseProps = DialogCloseProps;

export interface DrawerContentProps
  extends Omit<DialogContentProps, "size" | "placement" | "scrollBehavior">, DrawerOptions {}

/** The sliding panel. Stays in the page until its exit animation has finished. */
export function DrawerContent({ container, ...props }: DrawerContentProps) {
  const { open } = useDialogContext("DrawerContent");
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  if (!(open || present) || typeof document === "undefined") return null;
  return createPortal(
    <DrawerPanel {...props} closing={!open} onExited={() => setPresent(false)} />,
    container ?? document.body,
  );
}

function DrawerPanel({
  placement,
  size,
  swipeToClose,
  showHandle,
  closing,
  onExited,
  ...props
}: Omit<DrawerContentProps, "container"> & { closing: boolean; onExited: () => void }) {
  const { setOpen } = useDialogContext("DrawerContent");
  const panelRef = useRef<HTMLDivElement>(null);
  const { dir } = document.documentElement;
  const options: DrawerOptions = { placement, size, swipeToClose, showHandle, modal: props.modal };
  const resolved = resolveDrawerOptions(options);
  const latest = useLatest({ options, dir, close: () => setOpen(false), onExited });

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel || closing) return;
    return attachSwipe(panel, {
      getDirection: () => {
        const { options: o, dir: d } = latest.current;
        return getDrawerSwipeDirection(getDrawerSide(resolveDrawerOptions(o).placement, d));
      },
      canStart: (event) => canStartDrawerSwipe(latest.current.options, event, latest.current.dir),
      onDismiss: () => latest.current.close(),
    });
  }, [closing, latest]);

  // Wait for the exit animation, then remove the drawer.
  useLayoutEffect(() => {
    const overlay = panelRef.current?.parentElement;
    if (!closing || !overlay) return;
    const done = () => latest.current.onExited();
    const { animationName } = getComputedStyle(overlay);
    // No animation: reduced motion, no stylesheet, or a test environment.
    if (!animationName || animationName === "none") {
      done();
      return;
    }
    const onEnd = (event: AnimationEvent) => event.target === overlay && done();
    overlay.addEventListener("animationend", onEnd);
    const fallback = setTimeout(done, 1000);
    return () => {
      overlay.removeEventListener("animationend", onEnd);
      clearTimeout(fallback);
    };
  }, [closing, latest]);

  return (
    <DialogPanel
      {...props}
      panelRef={panelRef}
      closing={closing}
      overlayClass={cx(getDrawerOverlayClassName(options, dir), closing && DRAWER_OVERLAY_CLOSING_CLASS)}
      panelClass={getDrawerClassName(options, dir)}
      before={resolved.showHandle && <span className={DRAWER_HANDLE_CLASS} aria-hidden="true" />}
    />
  );
}
