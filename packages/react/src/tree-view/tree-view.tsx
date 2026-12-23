import {
  TREE_ARROW_ICON_PATH,
  TREE_CHECK_ICON_PATH,
  TREE_LABELS,
  TREE_MIXED_ICON_PATH,
  addLoadedTreeItems,
  cx,
  filterTree,
  findTreeNodeByText,
  getAllTreeItems,
  getTreeCheckState,
  getTreeClassName,
  getTreeItemAttributes,
  getTreeKeyAction,
  getTreeMatchParents,
  getTreeNodes,
  getTreeTabStop,
  resolveTreeOptions,
  selectTreeItem,
  splitMatch,
  toggleTreeCheck,
  type TreeItemInput,
  type TreeLabels,
  type TreeLoaded,
  type TreeNode,
  type TreeOptions,
  type TreePressModifiers,
} from "@nexa-ui/core";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

const NONE: readonly string[] = [];
/** Typing stops being one word after this pause, in ms. */
const TYPING_PAUSE = 600;

export interface TreeViewProps
  extends TreeOptions, Omit<HTMLAttributes<HTMLDivElement>, "children" | "defaultChecked"> {
  items: readonly TreeItemInput[];
  /** Values of the open rows (controlled). */
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (expanded: readonly string[]) => void;
  /** Values of the selected rows (controlled). A list, also with `selection="single"`. */
  selected?: readonly string[];
  defaultSelected?: readonly string[];
  onSelectedChange?: (selected: readonly string[]) => void;
  /** Values of the ticked rows (controlled), with `checkable`. */
  checked?: readonly string[];
  defaultChecked?: readonly string[];
  onCheckedChange?: (checked: readonly string[]) => void;
  /** Shows only the rows with this text, and opens the rows around them. */
  query?: string;
  /** Fetches the rows inside a `lazy` row, the first time it opens. */
  loadChildren?: (item: TreeItemInput) => Promise<readonly TreeItemInput[]>;
  /** A row was clicked, or Enter was pressed on it. */
  onItemPress?: (item: TreeItemInput) => void;
  /** Draws the text of a row. */
  renderItem?: (item: TreeItemInput, node: TreeNode) => ReactNode;
  /** Texts, for translation. */
  labels?: Partial<TreeLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Rows inside rows, such as folders and files.
 *
 *   <TreeView aria-label="Files" items={files} defaultExpanded={["src"]} onItemPress={open} />
 */
export function TreeView({
  items: itemsProp,
  size,
  guides,
  selection,
  expandOn,
  checkable,
  cascade,
  expanded: expandedProp,
  defaultExpanded = NONE,
  onExpandedChange,
  selected: selectedProp,
  defaultSelected = NONE,
  onSelectedChange,
  checked: checkedProp,
  defaultChecked = NONE,
  onCheckedChange,
  query = "",
  loadChildren,
  onItemPress,
  renderItem,
  labels,
  className,
  onKeyDown,
  ref,
  ...rest
}: TreeViewProps) {
  const options = resolveTreeOptions({ size, guides, selection, expandOn, checkable, cascade });
  const texts = { ...TREE_LABELS, ...labels };
  const [expanded, setExpanded] = useControllableState({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const [selected, setSelected] = useControllableState({
    value: selectedProp,
    defaultValue: defaultSelected,
    onChange: onSelectedChange,
  });
  const [checked, setChecked] = useControllableState({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  const [loaded, setLoaded] = useState<TreeLoaded>({});
  const [failed, setFailed] = useState<readonly string[]>(NONE);
  const [active, setActive] = useState<string | null>(null);
  /** Rows closed by hand during a search, which opens everything that matches. */
  const [closed, setClosed] = useState({ query, values: NONE });
  const rootRef = useRef<HTMLDivElement>(null);
  const merged = useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const anchor = useRef<string | null>(null);
  const typed = useRef({ text: "", time: 0 });
  const requested = useRef(new Set<string>());

  const items = useMemo(() => addLoadedTreeItems(itemsProp, loaded), [itemsProp, loaded]);
  const originals = useMemo(() => new Map(getAllTreeItems(items).map((item) => [item.value, item])), [items]);
  const closedNow = closed.query === query ? closed.values : NONE;
  const nodes = useMemo(() => {
    const open = new Set([...expanded, ...getTreeMatchParents(items, query)]);
    for (const value of closedNow) open.delete(value);
    return getTreeNodes(filterTree(items, query), open);
  }, [items, query, expanded, closedNow]);
  const checkedSet = useMemo(() => new Set(checked), [checked]);
  const tabStop = getTreeTabStop(nodes, active, selected);

  const isWaiting = (node: TreeNode) =>
    node.expanded && !node.item.children && !failed.includes(node.item.value);
  const waiting = nodes.filter(isWaiting).map((node) => node.item);
  const waitingKey = waiting.map((item) => item.value).join("\n");
  const latest = useLatest({
    waiting,
    loadChildren,
    onLoaded: (item: TreeItemInput, children: readonly TreeItemInput[]) => {
      setLoaded((now) => ({ ...now, [item.value]: children }));
      // What is inside a ticked row is ticked too.
      if (options.cascade && checked.includes(item.value))
        setChecked([...checked, ...children.filter((child) => !child.disabled).map((child) => child.value)]);
    },
    onFailed: (item: TreeItemInput) => {
      setFailed((now) => [...now, item.value]);
      setExpanded(expanded.filter((value) => value !== item.value));
    },
  });

  useEffect(() => {
    const { waiting, loadChildren } = latest.current;
    if (!loadChildren) return;
    for (const item of waiting) {
      if (requested.current.has(item.value)) continue;
      requested.current.add(item.value);
      loadChildren(item)
        .then(
          (children) => latest.current.onLoaded(item, children),
          () => latest.current.onFailed(item),
        )
        .finally(() => requested.current.delete(item.value));
    }
  }, [waitingKey, latest]);

  const focusRow = (value: string) => {
    setActive(value);
    const rows = Array.from(rootRef.current?.children ?? []) as HTMLElement[];
    rows.find((row) => row.dataset.value === value)?.focus();
  };

  const setOpen = (values: readonly string[], open: boolean) => {
    if (open) {
      setFailed((now) => now.filter((value) => !values.includes(value)));
      setExpanded([...new Set([...expanded, ...values])]);
    } else setExpanded(expanded.filter((value) => !values.includes(value)));
    if (query)
      setClosed({
        query,
        values: open ? closedNow.filter((value) => !values.includes(value)) : [...closedNow, ...values],
      });
  };

  const select = (value: string, modifiers?: TreePressModifiers) => {
    setSelected(selectTreeItem(nodes, selected, value, options.selection, modifiers, anchor.current));
    if (!modifiers?.range) anchor.current = value;
  };
  const tick = (value: string) => setChecked(toggleTreeCheck(items, checked, value, options.cascade));

  const press = (node: TreeNode, modifiers: TreePressModifiers = {}) => {
    const { item } = node;
    const ticks = options.checkable && options.selection === "none";
    const extends_ = options.selection === "multiple" && (modifiers.range || modifiers.toggle);
    if (!item.disabled) {
      if (ticks) tick(item.value);
      else select(item.value, modifiers);
    }
    if (extends_) return;
    if (node.expandable && options.expandOn === "row" && (!ticks || item.disabled))
      setOpen([item.value], !node.expanded);
    if (!item.disabled) onItemPress?.(item);
  };

  const handleClick = (event: MouseEvent<HTMLElement>, node: TreeNode) => {
    const target = event.target as Element;
    // A button or link in your own row does its own work.
    if (target.closest("a, button, input, select, textarea")) return;
    setActive(node.item.value);
    if (node.expandable && target.closest(".nexa-tree__toggle")) setOpen([node.item.value], !node.expanded);
    else if (target.closest(".nexa-tree__check")) tick(node.item.value);
    else press(node, { toggle: event.ctrlKey || event.metaKey, range: event.shiftKey });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const value = (event.target as HTMLElement).dataset.value;
    const isRow = (event.target as HTMLElement).parentElement === event.currentTarget;
    const node = nodes.find((other) => other.item.value === value);
    if (event.defaultPrevented || !isRow || !node) return;
    const action = getTreeKeyAction(event, nodes, node.item.value, {
      rtl: getComputedStyle(event.currentTarget).direction === "rtl",
      multiple: options.selection === "multiple",
    });
    if (!action) return;
    event.preventDefault();
    switch (action.type) {
      case "focus":
        focusRow(action.value);
        if (action.range) {
          anchor.current ??= node.item.value;
          select(action.value, { range: true });
        }
        break;
      case "expand":
        setOpen(action.values, true);
        break;
      case "collapse":
        setOpen([action.value], false);
        break;
      case "toggle":
        if (options.checkable) tick(action.value);
        else if (options.selection === "none") press(node);
        else select(action.value, { toggle: !action.range, range: action.range });
        break;
      case "press":
        press(node);
        break;
      case "selectAll":
        setSelected(nodes.filter((other) => !other.item.disabled).map((other) => other.item.value));
        break;
      case "type": {
        const { text, time } = typed.current;
        const next = (event.timeStamp - time < TYPING_PAUSE ? text : "") + action.key;
        typed.current = { text: next, time: event.timeStamp };
        const found = findTreeNodeByText(nodes, next, node.item.value);
        if (found !== undefined) focusRow(found);
      }
    }
  };

  return (
    <div
      {...rest}
      ref={merged}
      className={cx(getTreeClassName(options), className)}
      // A tree without rows is not allowed.
      role={nodes.length > 0 ? "tree" : "group"}
      aria-multiselectable={(nodes.length > 0 && options.selection === "multiple") || undefined}
      onKeyDown={handleKeyDown}
    >
      {nodes.length === 0 && (
        <div className="nexa-tree__empty" role="status">
          {texts.empty}
        </div>
      )}
      {nodes.map((node) => {
        const { item } = node;
        const state = options.checkable
          ? getTreeCheckState(originals.get(item.value) ?? item, checkedSet, options.cascade)
          : undefined;
        const loading = isWaiting(node);
        const icon = (node.expanded && item.openIcon) || item.icon;
        return (
          <div
            key={item.value}
            className="nexa-tree__item"
            {...getTreeItemAttributes(node, {
              selected: selected.includes(item.value),
              checked: state,
              selection: options.selection,
              loading,
            })}
            tabIndex={item.value === tabStop ? 0 : -1}
            onFocus={() => setActive(item.value)}
            onClick={(event) => handleClick(event, node)}
          >
            {Array.from({ length: node.level - 1 }, (_, i) => (
              <span key={i} className="nexa-tree__guide" />
            ))}
            <span className="nexa-tree__toggle">
              {node.expandable && <PathIcon d={TREE_ARROW_ICON_PATH} />}
            </span>
            {options.checkable && (
              <span className="nexa-tree__check">
                {state !== false && (
                  <PathIcon d={state === "indeterminate" ? TREE_MIXED_ICON_PATH : TREE_CHECK_ICON_PATH} />
                )}
              </span>
            )}
            {icon && (
              <span className="nexa-tree__icon">
                <PathIcon d={icon} />
              </span>
            )}
            <span className="nexa-tree__text">
              {renderItem
                ? renderItem(item, node)
                : splitMatch(item.label, query).map((part, i) =>
                    part.match ? (
                      <mark key={i} className="nexa-tree__match">
                        {part.text}
                      </mark>
                    ) : (
                      part.text
                    ),
                  )}
              {!renderItem && item.description && (
                <span className="nexa-tree__description">{item.description}</span>
              )}
              {failed.includes(item.value) && <span className="nexa-tree__error">{texts.loadError}</span>}
              {loading && <span className="nexa-tree__hidden">{texts.loading}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}
