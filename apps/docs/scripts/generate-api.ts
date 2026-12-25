/**
 * Writes src/generated/api.json: the props of every React component and the inputs and outputs of every Angular
 * one, for the tables in the docs. They come from the built packages, so the tables can't fall behind the code.
 *
 *   names, types and descriptions   the .d.ts files in packages/{react,angular}/dist
 *   default values                  the source, and the *_DEFAULTS objects of @nexa-ui/core
 */
import * as core from "@nexa-ui/core";
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

export interface ApiEntry {
  name: string;
  type: string;
  description: string;
  required: boolean;
  default?: string;
  /** Angular only: an input, an input you can also bind both ways, or an output. */
  kind?: "input" | "model" | "output";
}
export interface ApiTable {
  /** Angular: where the component or directive goes, such as `button[nexaButton]`. */
  selector?: string;
  description: string;
  entries: ApiEntry[];
}
export type Api = Record<"react" | "angular" | "types", Record<string, ApiTable>>;

const packages = fileURLToPath(new URL("../../../packages/", import.meta.url)).replaceAll("\\", "/");
const reactTypes = `${packages}react/dist/index.d.ts`;
const angularTypes = `${packages}angular/dist/types/nexa-ui-angular.d.ts`;
const coreTypes = `${packages}core/dist/index.d.ts`;

const program = ts.createProgram([reactTypes, angularTypes, coreTypes], {
  strict: true,
  skipLibCheck: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
});
const checker = program.getTypeChecker();

/** Default values in the source: `function Select({ size = "md" })` and `size = input("md")`. */
const defaults: Record<string, Record<string, string>> = {};
const simple = (node: ts.Expression) =>
  ts.isLiteralExpression(node) ||
  ts.isArrowFunction(node) ||
  [ts.SyntaxKind.TrueKeyword, ts.SyntaxKind.FalseKeyword, ts.SyntaxKind.NullKeyword].includes(node.kind);
for (const file of globSync(["react/src/**/*.tsx", "angular/src/lib/**/*.ts"], { cwd: packages })) {
  if (/\.(stories|test|spec)\./.test(file)) continue;
  const source = ts.createSourceFile(
    file,
    readFileSync(packages + file, "utf8"),
    ts.ScriptTarget.ES2022,
    true,
  );
  ts.forEachChild(source, (node) => {
    if (ts.isFunctionDeclaration(node) && node.name) {
      const first = node.parameters[0]?.name;
      if (!first || !ts.isObjectBindingPattern(first)) return;
      for (const { name, propertyName, initializer } of first.elements) {
        if (initializer && simple(initializer))
          (defaults[node.name.text] ??= {})[(propertyName ?? name).getText()] = initializer.getText();
      }
    } else if (ts.isClassDeclaration(node) && node.name) {
      for (const member of node.members) {
        if (!ts.isPropertyDeclaration(member) || !member.initializer) continue;
        const call = member.initializer;
        if (!ts.isCallExpression(call) || !/^(input|model)$/.test(call.expression.getText())) continue;
        const value = call.arguments[0];
        if (value && simple(value))
          (defaults[node.name.text] ??= {})[member.name.getText()] = value.getText();
      }
    }
  });
}
/** Defaults that live in the core, by component: BUTTON_DEFAULTS is for Button and NexaButton. */
const coreDefaults = core as unknown as Record<string, Record<string, unknown> | undefined>;
function getCoreDefault(component: string, name: string): string | undefined {
  const words = component
    .replace(/^Nexa/, "")
    .replace(/(?<!^)([A-Z])/g, "_$1")
    .toUpperCase()
    .split("_");
  // "DialogContent" → DIALOG_CONTENT_DEFAULTS, then DIALOG_DEFAULTS.
  for (let length = words.length; length > 0; length--) {
    const value = coreDefaults[`${words.slice(0, length).join("_")}_DEFAULTS`]?.[name];
    if (value !== undefined && typeof value !== "object") return JSON.stringify(value);
  }
  return undefined;
}

const getText = (symbol: ts.Symbol) =>
  ts
    .displayPartsToString(symbol.getDocumentationComment(checker))
    .replace(/\s*\n\s*/g, " ")
    .trim();

/** The type as text, with short unions written out: `"sm" | "md" | "lg"` says more than `ButtonSize`. */
function toText(type: ts.Type, depth = 0): string {
  if (type.isUnion() && depth === 0) {
    const parts = type.types.filter((part) => !(part.flags & ts.TypeFlags.Undefined));
    const booleans = parts.filter((part) => part.flags & ts.TypeFlags.BooleanLiteral);
    const rest = parts.filter((part) => !(part.flags & ts.TypeFlags.BooleanLiteral));
    const texts = rest.map((part) => toText(part, 1));
    if (booleans.length === 2) texts.unshift("boolean");
    else if (booleans[0]) texts.unshift(checker.typeToString(booleans[0]));
    return [...new Set(texts)].map((t) => (parts.length > 1 && t.includes("=>") ? `(${t})` : t)).join(" | ");
  }
  return checker
    .typeToString(
      type,
      undefined,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType,
    )
    .replaceAll("'", '"')
    .replace(/import\("[^"]+"\)\./g, "")
    .replace(/React\.|readonly (?=\w+\[\])/g, "")
    .replace(/ReactElement<unknown, string \| JSXElementConstructor<any>>/g, "ReactElement");
}
/** ReactNode is a union of ten types, which nobody wants to read. */
function getPropType(symbol: ts.Symbol, type: ts.Type): string {
  const node = (symbol.declarations?.[0] as ts.PropertySignature | undefined)?.type?.getText() ?? "";
  if (/^(React\.)?(ReactNode|ReactElement|ToasterOptions|CSSProperties)$/.test(node))
    return node.replace("React.", "");
  const text = toText(type).replace(/^(false \| true|true \| false)$/, "boolean");
  // Very long unions and object types: the name says more.
  return text.length > 160 && node && node.length < text.length ? node.replace(/\s+/g, " ") : text;
}

/** Everything but what every HTML element has. */
const isOwn = (symbol: ts.Symbol) =>
  symbol.declarations?.some((node) => !/@types\/react|typescript\/lib/.test(node.getSourceFile().fileName)) ??
  false;

function getEntries(component: string, type: ts.Type, at: ts.Node, isProps = true): ApiEntry[] {
  // A union such as Select's (single or multiple) has props that only some of its parts have.
  const props = new Map<string, ts.Symbol[]>();
  for (const part of type.isUnion() ? type.types : [type])
    for (const symbol of checker.getPropertiesOfType(part))
      props.set(symbol.name, [...(props.get(symbol.name) ?? []), symbol]);
  const entries: ApiEntry[] = [];
  for (const [name, symbols] of props) {
    const own = symbols.filter(isOwn);
    // `ref` and `key` belong to React itself. In a plain object, `key` is a field like any other.
    if (own.length === 0 || (isProps && (name === "ref" || name === "key"))) continue;
    const types = [
      ...new Set(own.map((symbol) => getPropType(symbol, checker.getTypeOfSymbolAtLocation(symbol, at)))),
    ];
    const type = types.join(" | ").replace(/^(false \| true|true \| false)$/, "boolean");
    const coreDefault = getCoreDefault(component, name);
    entries.push({
      name,
      type,
      description: getText(own[0]!),
      required: own.every((symbol) => !(symbol.flags & ts.SymbolFlags.Optional)),
      // StepperNext has a `variant` too, but not the one in STEPPER_DEFAULTS. So the default has to fit the type.
      default:
        defaults[component]?.[name] ??
        (coreDefault?.startsWith('"') && type.includes('"') && !type.includes(coreDefault)
          ? undefined
          : coreDefault),
    });
  }
  return sortEntries(entries);
}
const sortEntries = (entries: ApiEntry[]) =>
  entries.sort((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name));

/** Name and symbol, as they can differ: Drawer is the Dialog under another name. */
function getExports(file: string): { name: string; symbol: ts.Symbol }[] {
  const module = checker.getSymbolAtLocation(program.getSourceFile(file)!)!;
  return checker.getExportsOfModule(module).map((symbol) => ({
    name: symbol.name,
    symbol: symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol,
  }));
}
/** The first paragraph: what it is. The examples in the comment are for editors. */
const getSummary = (symbol: ts.Symbol) =>
  ts
    .displayPartsToString(symbol.getDocumentationComment(checker))
    .split(/\n\s*\n|\n {2,}/)[0]!
    .replace(/\s*\n\s*/g, " ")
    .replace(/:$/, ".");

const api: Api = { react: {}, angular: {}, types: {} };

for (const { name: exported, symbol } of getExports(reactTypes)) {
  const node = symbol.declarations?.[0];
  if (!node || !/^[A-Z]/.test(exported)) continue;
  const call = checker.getTypeOfSymbolAtLocation(symbol, node).getCallSignatures()[0];
  const props = call?.parameters[0];
  if (call && symbol.flags & (ts.SymbolFlags.Function | ts.SymbolFlags.Variable))
    api.react[exported] = {
      description: getSummary(symbol),
      entries: props ? getEntries(exported, checker.getTypeOfSymbolAtLocation(props, node), node) : [],
    };
}
for (const { name: exported, symbol } of [...getExports(reactTypes), ...getExports(coreTypes)]) {
  const node = symbol.declarations?.[0];
  if (
    node &&
    ts.isInterfaceDeclaration(node) &&
    /Column|Option$|State$|Preset$|Content$|Input$|Mark$|Swatch$|Slot$|Move$|^FabAction$|^TourStep$|^(PieSlice|GaugeRange|ActivityRing|HeatmapCell|WaterfallStep|Candle|BulletItem|BoxPlotItem|ScatterPoint|ChartPointInfo|BankAccount|Payee|Transaction|SpendingItem|RateTickerItem|TrailEntry|IdentityDocument|TransferDraft|Transfer|LoanLimits|LoanValue|CardValue|NotificationItem|FilterBarView)$/.test(
      exported,
    )
  )
    api.types[exported] ??= {
      description: getSummary(symbol),
      entries: getEntries(exported, checker.getDeclaredTypeOfSymbol(symbol), node, false),
    };
}

for (const { name: exported, symbol } of getExports(angularTypes)) {
  const node = symbol.declarations?.[0];
  if (!node || !ts.isClassDeclaration(node)) continue;
  const definition = node.members.find((member) => /^ɵ(cmp|dir)$/.test(member.name?.getText() ?? ""));
  const type = (definition as ts.PropertyDeclaration | undefined)?.type as ts.TypeReferenceNode | undefined;
  const selector = type?.typeArguments?.[1]?.getText().replace(/^"|"$/g, "");
  const aliases: Record<string, string> = {};
  const required = new Set<string>();
  const inputs = type?.typeArguments?.[3];
  if (inputs && ts.isTypeLiteralNode(inputs))
    for (const member of inputs.members) {
      const name = member.name!.getText().replaceAll('"', "");
      const text = (member as ts.PropertySignature).type!.getText();
      aliases[name] = /"alias": "([^"]+)"/.exec(text)?.[1] ?? name;
      if (/"required": true/.test(text)) required.add(name);
    }
  const entries: ApiEntry[] = [];
  for (const property of checker.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(symbol))) {
    const propertyType = checker.getTypeOfSymbolAtLocation(property, node);
    const wrapper = propertyType.symbol?.name;
    const value = checker.getTypeArguments(propertyType as ts.TypeReference)[0];
    if (
      !value ||
      !/^(InputSignal|InputSignalWithTransform|ModelSignal|OutputEmitterRef)$/.test(wrapper ?? "")
    )
      continue;
    const name = aliases[property.name] ?? property.name;
    // Inputs may come from a base class, so look for the default there as well.
    const owner = (property.declarations?.[0]?.parent as ts.ClassDeclaration | undefined)?.name?.text;
    const written = defaults[exported]?.[property.name] ?? defaults[owner ?? ""]?.[property.name];
    entries.push({
      name,
      type: getPropType(property, value),
      description: getText(property),
      required: required.has(property.name),
      default:
        wrapper === "OutputEmitterRef" ? undefined : (written ?? getCoreDefault(exported, property.name)),
      kind: wrapper === "OutputEmitterRef" ? "output" : wrapper === "ModelSignal" ? "model" : "input",
    });
  }
  api.angular[exported] = {
    selector: selector === "never" ? undefined : selector,
    description: getSummary(symbol),
    entries: sortEntries(entries).sort((a, b) => Number(a.kind === "output") - Number(b.kind === "output")),
  };
}

// Angular inputs often have no comment, as they mean the same as the prop. Borrow the one of React.
for (const [name, table] of Object.entries(api.angular)) {
  const base = name.replace(/^Nexa/, "");
  const react = [api.react[base], api.react[`${base}Content`]];
  for (const entry of table.entries)
    entry.description ||=
      react.map((one) => one?.entries.find((prop) => prop.name === entry.name)?.description).find(Boolean) ??
      "";
}

const out = fileURLToPath(new URL("../src/generated/", import.meta.url));
mkdirSync(out, { recursive: true });
const file = `${out}api.json`;
const json = JSON.stringify(api, null, 1);
// Only when something changed, so the dev server doesn't reload for nothing.
if (!existsSync(file) || readFileSync(file, "utf8") !== json) writeFileSync(file, json);
console.log(
  `api.json: ${Object.keys(api.react).length} React components, ${Object.keys(api.angular).length} Angular classes`,
);
