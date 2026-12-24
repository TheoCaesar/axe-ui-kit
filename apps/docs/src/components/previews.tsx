import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AnimatedNumber,
  Avatar,
  AvatarGroup,
  BackButton,
  Badge,
  Breadcrumb,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Chip,
  CloseButton,
  CodeInput,
  Collapsible,
  ColorPicker,
  Combobox,
  CopyButton,
  Countdown,
  DatePicker,
  DateRangePicker,
  Divider,
  EmptyState,
  EventCalendar,
  FeedbackPrompt,
  FileUpload,
  FloatingActionButton,
  FormField,
  InlineEdit,
  Input,
  Kanban,
  Kbd,
  Link,
  List,
  ListItem,
  Loader,
  MoreButton,
  Navbar,
  NavbarBrand,
  NavbarLink,
  NavbarNav,
  NumberInput,
  Pagination,
  PasswordInput,
  Progress,
  Radio,
  RadioGroup,
  Rating,
  ReadingProgress,
  ScrollArea,
  Scrollspy,
  Select,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarLayout,
  SiteBanner,
  Skeleton,
  Slider,
  Spinner,
  Stat,
  StatusIndicator,
  Step,
  Stepper,
  StepperList,
  StoreButton,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  TagsInput,
  Textarea,
  ThemeSwitch,
  Timeline,
  TimelineItem,
  TimePicker,
  ToggleGroup,
  ToggleGroupItem,
  TreeView,
  TruncatedText,
  ActivityGauge,
  AreaChart,
  BarChart,
  BoxPlot,
  BubbleChart,
  BulletChart,
  CandlestickChart,
  ColumnChart,
  DonutChart,
  Gauge,
  Heatmap,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
  WaterfallChart,
  WorkflowGraph,
} from "@nexa-ui/react";
import { hills } from "../examples/image/pictures";
import type { CSSProperties, ReactNode } from "react";

/** Things that only show after a click are drawn by hand, with the same classes and colours. */
const Panel = ({ children, width = "11rem" }: { children: ReactNode; width?: string }) => (
  <div className="gallery__panel" style={{ width }}>
    {children}
  </div>
);
const Wide = ({ children }: { children: ReactNode }) => <div style={{ width: "12rem" }}>{children}</div>;
/** Made up. Kept apart from the field, because secret scanners such as GitGuardian flag a text inside a password field. */
const sample = "nexa-ui-kit";
const bar = (width: string) => <Skeleton animation="none" width={width} />;

/** This page has no script, so a chart is drawn for a place of 600px wide. Zoomed out, it fits. */
const small = {
  height: 270,
  legend: "none",
  tooltip: false,
  style: { width: 600, flex: "none", zoom: 0.4 },
} as const;
const quarters = [
  { x: "Q1", a: 30, b: 18 },
  { x: "Q2", a: 24, b: 26 },
  { x: "Q3", a: 42, b: 22 },
  { x: "Q4", a: 50, b: 34 },
];
const two = [{ key: "a" }, { key: "b" }];
const parts = [
  { label: "A", value: 46 },
  { label: "B", value: 28 },
  { label: "C", value: 16 },
];
const dots = [
  [2, 3, 12],
  [4, 5, 30],
  [5, 4, 8],
  [7, 8, 44],
  [8, 6, 16],
].map(([x, y, size]) => ({ x: x!, y: y!, size: size! }));

export const previews: Record<string, () => ReactNode> = {
  accordion: () => (
    <Wide>
      <Accordion variant="separated" size="sm">
        {["Shipping", "Returns"].map((name) => (
          <AccordionItem key={name} value={name}>
            <AccordionTrigger>{name}</AccordionTrigger>
          </AccordionItem>
        ))}
      </Accordion>
    </Wide>
  ),
  alert: () => (
    <Alert status="success" role="none">
      Settings saved.
    </Alert>
  ),
  avatar: () => (
    <AvatarGroup>
      <Avatar name="Ada Lovelace" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Alan Turing" />
    </AvatarGroup>
  ),
  badge: () => (
    <div className="demo-row">
      <Badge color="success">Active</Badge>
      <Badge color="info" pill>
        12 new
      </Badge>
    </div>
  ),
  button: () => (
    <div className="demo-row">
      <Button>Save</Button>
      <Button variant="secondary">Cancel</Button>
    </div>
  ),
  calendar: () => (
    <div style={{ zoom: 0.5 }}>
      <Calendar defaultValue="2027-01-14" today="2027-01-06" />
    </div>
  ),
  card: () => (
    <Wide>
      <Card size="sm" variant="elevated">
        <CardHeader>
          <CardTitle>Weekend in Lisbon</CardTitle>
          <CardDescription>3 nights</CardDescription>
        </CardHeader>
      </Card>
    </Wide>
  ),
  checkbox: () => (
    <div className="demo-stack">
      <Checkbox defaultChecked>Cheese</Checkbox>
      <Checkbox>Olives</Checkbox>
    </div>
  ),
  chip: () => (
    <div className="demo-row">
      <Chip selectable defaultSelected>
        In stock
      </Chip>
      <Chip onRemove={() => {}}>design</Chip>
    </div>
  ),
  combobox: () => (
    <Combobox
      label="Tags"
      multiple
      options={["docs", "design"].map((tag) => ({ value: tag, label: tag }))}
      defaultValue={["docs"]}
    />
  ),
  "data-table": () => (
    <table className="gallery__table">
      <tbody>
        {[
          ["Zoë Jansen", "Design", "€38k"],
          ["Noah Rossi", "Sales", "€97k"],
          ["Amina Tanaka", "Support", "€56k"],
        ].map((row) => (
          <tr key={row[0]}>
            {row.map((cell) => (
              <td key={cell}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
  "date-picker": () => (
    <Wide>
      <DatePicker label="Date" defaultValue="2027-01-31" fullWidth />
    </Wide>
  ),
  dialog: () => (
    <Panel>
      <strong>Delete file?</strong>
      <div className="demo-row" style={{ justifyContent: "end" }}>
        <Button size="sm" variant="secondary">
          Cancel
        </Button>
        <Button size="sm" variant="danger">
          Delete
        </Button>
      </div>
    </Panel>
  ),
  divider: () => (
    <Wide>
      <Divider>or</Divider>
    </Wide>
  ),
  drawer: () => (
    <div className="gallery__drawer">
      <strong>Filters</strong>
      {bar("100%")}
      {bar("70%")}
    </div>
  ),
  "empty-state": () => <EmptyState size="sm" title="No projects yet" headingLevel={6} />,
  input: () => (
    <Wide>
      <Input label="Email" placeholder="you@example.com" fullWidth />
    </Wide>
  ),
  list: () => (
    <Wide>
      <List variant="outline" divided size="sm">
        <ListItem end="Online">Ada</ListItem>
        <ListItem end="Monday">Grace</ListItem>
      </List>
    </Wide>
  ),
  menu: () => (
    <Panel width="9rem">
      <span>Edit</span>
      <span>Duplicate</span>
      <span style={{ color: "var(--nexa-color-danger-text)" }}>Delete</span>
    </Panel>
  ),
  pagination: () => <Pagination count={3} defaultPage={2} size="sm" variant="outline" />,
  "password-input": () => (
    <Wide>
      <PasswordInput label="Password" defaultValue={sample} fullWidth />
    </Wide>
  ),
  popover: () => (
    <Panel>
      <strong>Ada Lovelace</strong>
      <span>Wrote the first program.</span>
    </Panel>
  ),
  progress: () => (
    <Wide>
      <Progress label="Uploading" value={64} showValue />
    </Wide>
  ),
  radio: () => (
    <RadioGroup aria-label="Shipping" defaultValue="standard">
      <Radio value="standard">Standard</Radio>
      <Radio value="express">Express</Radio>
    </RadioGroup>
  ),
  select: () => (
    <Wide>
      <Select label="Fruit" options={[{ value: "apple", label: "Apple" }]} defaultValue="apple" fullWidth />
    </Wide>
  ),
  skeleton: () => (
    <Wide>
      <Skeleton lines={3} />
    </Wide>
  ),
  slider: () => (
    <Wide>
      <Slider label="Volume" defaultValue={60} showValue />
    </Wide>
  ),
  spinner: () => <Spinner size="lg" />,
  stat: () => <Stat label="Visitors" value={12480} locale="en" change={12.5} />,
  stepper: () => (
    <Stepper defaultValue={1} size="sm" labelPosition="bottom" style={{ width: "13rem" }}>
      <StepperList aria-label="Checkout">
        <Step label="Cart" />
        <Step label="Pay" />
        <Step label="Done" />
      </StepperList>
    </Stepper>
  ),
  switch: () => <Switch defaultChecked>Updates</Switch>,
  tabs: () => (
    <Tabs defaultValue="profile" variant="pills" size="sm">
      <TabsList aria-label="Account">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
    </Tabs>
  ),
  textarea: () => (
    <Wide>
      <Textarea aria-label="Comment" placeholder="Write something…" fullWidth style={{ minWidth: 0 }} />
    </Wide>
  ),
  timeline: () => (
    <Timeline size="sm">
      <TimelineItem title="Ordered" />
      <TimelineItem title="On its way" color="neutral" />
    </Timeline>
  ),
  toast: () => (
    <Panel width="13rem">
      <strong>Message archived</strong>
      <span style={{ color: "var(--nexa-color-primary-text)" }}>Undo</span>
    </Panel>
  ),
  tooltip: () => (
    <div className="demo-stack" style={{ justifyItems: "center", gap: 6 }}>
      <span className="gallery__tooltip">Saves your work</span>
      <Button size="sm">Save</Button>
    </div>
  ),
  "form-field": () => (
    <Wide>
      <FormField label="Volume" helperText="Any control" fullWidth>
        <input type="range" />
      </FormField>
    </Wide>
  ),
  "number-input": () => (
    <Wide>
      <NumberInput label="Guests" defaultValue={2} buttons="sides" fullWidth />
    </Wide>
  ),
  "code-input": () => <CodeInput label="Code" length={4} size="sm" defaultValue="12" />,
  "tags-input": () => (
    <Wide>
      <TagsInput label="Skills" defaultValue={["React", "Angular"]} fullWidth />
    </Wide>
  ),
  "file-upload": () => (
    <Wide>
      <FileUpload aria-label="Photos" size="sm" fullWidth />
    </Wide>
  ),
  "time-picker": () => (
    <Wide>
      <TimePicker label="Start" defaultValue="09:30" fullWidth />
    </Wide>
  ),
  "date-range-picker": () => (
    <div style={{ width: "14.5rem" }}>
      <DateRangePicker
        label="Period"
        size="sm"
        locale="en-GB"
        defaultValue={{ start: "2027-01-04", end: "2027-01-08" }}
        fullWidth
      />
    </div>
  ),
  rating: () => <Rating aria-label="Rating" defaultValue={4} />,
  "color-picker": () => (
    <Wide>
      <ColorPicker label="Colour" defaultValue="#4f46e5" fullWidth />
    </Wide>
  ),
  breadcrumb: () => (
    <Breadcrumb size="sm" items={[{ label: "Home" }, { label: "Shoes" }, { label: "Runner" }]} />
  ),
  "button-group": () => (
    <ButtonGroup aria-label="Document" variant="ghost" size="sm">
      <Button>Edit</Button>
      <Button>Copy</Button>
      <Button>Share</Button>
    </ButtonGroup>
  ),
  "toggle-group": () => (
    <ToggleGroup aria-label="Period" variant="segmented" size="sm" defaultValue={["week"]}>
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  ),
  navbar: () => (
    <div style={{ width: "14.5rem", border: "1px solid var(--nexa-color-border)", borderRadius: 8 }}>
      <Navbar size="sm" collapseBelow="never" bordered={false}>
        <NavbarBrand>Acme</NavbarBrand>
        <NavbarNav align="end">
          <NavbarLink active>Home</NavbarLink>
          <NavbarLink>Docs</NavbarLink>
        </NavbarNav>
      </Navbar>
    </div>
  ),
  sidebar: () => (
    <div
      style={{
        width: "12rem",
        border: "1px solid var(--nexa-color-border)",
        borderRadius: 8,
        overflow: "hidden",
      }}
    >
      <SidebarLayout
        narrowBelow={0}
        shortcut={null}
        style={{ minHeight: 0, height: "7rem", "--nexa-sidebar-width": "6rem" } as CSSProperties}
      >
        <Sidebar variant="muted" size="sm">
          <SidebarContent>
            <SidebarGroup>
              <SidebarItem active>Home</SidebarItem>
              <SidebarItem>Orders</SidebarItem>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <div style={{ display: "grid", flex: 1, alignContent: "start", gap: 8, padding: 12 }}>
          {bar("90%")}
          {bar("60%")}
        </div>
      </SidebarLayout>
    </div>
  ),
  "command-palette": () => (
    <Panel width="13rem">
      <span style={{ color: "var(--nexa-color-text-muted)" }}>Search…</span>
      <span style={{ background: "var(--nexa-color-surface-muted)", borderRadius: 4, padding: "2px 6px" }}>
        New file
      </span>
      <span style={{ padding: "2px 6px" }}>Invite people</span>
    </Panel>
  ),
  "tree-view": () => (
    <TreeView
      aria-label="Files"
      size="sm"
      guides
      style={{ width: "10rem" }}
      defaultExpanded={["src"]}
      items={[
        {
          value: "src",
          label: "src",
          children: [
            { value: "app", label: "App.tsx" },
            { value: "main", label: "main.tsx" },
          ],
        },
        { value: "docs", label: "docs", children: [{ value: "guide", label: "Guide" }] },
      ]}
    />
  ),
  carousel: () => (
    <div style={{ display: "grid", gap: 10, justifyItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span>‹</span>
        <div
          style={{
            width: "9rem",
            height: "4.5rem",
            borderRadius: 8,
            background: "var(--nexa-color-primary-subtle)",
          }}
        />
        <span>›</span>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {["primary", "border-hover", "border-hover"].map((color, i) => (
          <span
            key={i}
            style={{ width: 7, height: 7, borderRadius: 7, background: `var(--nexa-color-${color})` }}
          />
        ))}
      </div>
    </div>
  ),
  "event-calendar": () => (
    <div style={{ width: "14.5rem", height: "9rem", overflow: "hidden" }}>
      <EventCalendar
        views={["month"]}
        now="2026-12-09T09:00"
        events={[
          { value: "a", title: "Trip", start: "2026-12-01", end: "2026-12-03", color: "success" },
          { value: "b", title: "Demo", start: "2026-12-09T10:00" },
          { value: "c", title: "Lunch", start: "2026-12-11T12:00", color: "warning" },
        ]}
      />
    </div>
  ),
  kanban: () => (
    <Kanban
      aria-label="Tasks"
      size="sm"
      columnWidth="6.5rem"
      style={{ width: "14.5rem", overflow: "hidden" }}
      defaultColumns={[
        {
          value: "todo",
          title: "To do",
          cards: [
            { value: "a", title: "Login" },
            { value: "b", title: "Emails" },
          ],
        },
        { value: "done", title: "Done", cards: [{ value: "c", title: "Logo" }] },
      ]}
    />
  ),
  "animated-number": () => (
    <AnimatedNumber value={12500} suffix="+" locale="en" style={{ fontSize: "2rem" }} />
  ),
  collapsible: () => (
    <Wide>
      <Collapsible label="Shipping" variant="subtle" size="sm" defaultOpen>
        Two working days.
      </Collapsible>
    </Wide>
  ),
  "cookie-notice": () => (
    <Panel>
      <strong>Cookies on this site</strong>
      <div className="demo-row">
        <Button size="sm">Accept</Button>
        <Button size="sm">Refuse</Button>
      </div>
    </Panel>
  ),
  "copy-button": () => <CopyButton value="" />,
  countdown: () => (
    <Countdown to={0} units={["hour", "minute", "second"]} size="sm" locale="en" completed={undefined} />
  ),
  "error-page": () => (
    <div style={{ textAlign: "center" }}>
      <strong style={{ fontSize: "1.75rem" }}>404</strong>
      <div>We can't find this page</div>
    </div>
  ),
  "feedback-prompt": () => <FeedbackPrompt variant="inline" />,
  "floating-action-button": () => <FloatingActionButton label="Add" position="static" />,
  image: () => <img src={hills} alt="" style={{ width: "10rem", borderRadius: "var(--nexa-radius-md)" }} />,
  "infinite-scroll": () => (
    <Panel>
      {bar("100%")}
      {bar("80%")}
      <Loader label="Loading more…" showLabel size="sm" />
    </Panel>
  ),
  "inline-edit": () => <InlineEdit label="Name" defaultValue="Summer campaign" />,
  kbd: () => <Kbd keys="mod+k" size="lg" />,
  link: () => <Link href="#">See our prices</Link>,
  loader: () => <Loader size="lg" label="" />,
  "loading-overlay": () => (
    <Panel>
      {bar("100%")}
      <Loader label="Saving…" showLabel />
      {bar("100%")}
    </Panel>
  ),
  "offline-banner": () => (
    <div className="nexa-offline nexa-offline--static">
      <div className="nexa-offline__bar">You are offline</div>
    </div>
  ),
  "reading-progress": () => (
    <Panel>
      <ReadingProgress position="static" style={{ "--nexa-progress": 0.6 } as CSSProperties} />
      {bar("100%")}
      {bar("90%")}
      {bar("70%")}
    </Panel>
  ),
  "relative-time": () => <span>Saved 5 minutes ago</span>,
  "scroll-area": () => (
    <Wide>
      <ScrollArea maxHeight="5rem" hint="fade" label="Rules">
        Be kind, say what you mean, and leave the kitchen as you found it. If something breaks, tell somebody.
      </ScrollArea>
    </Wide>
  ),
  "scroll-to-top": () => (
    <FloatingActionButton
      label="Back to top"
      position="static"
      color="surface"
      icon={
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      }
    />
  ),
  scrollspy: () => (
    <Scrollspy
      size="sm"
      title="On this page"
      items={[
        { value: "a", label: "Install" },
        { value: "b", label: "Pick a theme" },
        { value: "c", label: "Get help" },
      ]}
    />
  ),
  "show-more": () => (
    <Wide>
      <TruncatedText lines={2}>
        The harbour was quiet that morning. The boats that had left were small dots.
      </TruncatedText>
      <Link href="#">Show more</Link>
    </Wide>
  ),
  "site-banner": () => (
    <div style={{ width: "14rem" }}>
      <SiteBanner>Our new office is open</SiteBanner>
    </div>
  ),
  "skip-link": () => <Button size="sm">Skip to content</Button>,
  "status-indicator": () => (
    <div className="demo-row">
      <StatusIndicator color="success">Online</StatusIndicator>
      <StatusIndicator color="danger" variant="subtle" icon>
        Down
      </StatusIndicator>
    </div>
  ),
  "sticky-bar": () => (
    <Panel>
      {bar("100%")}
      {bar("60%")}
      <div className="demo-row" style={{ justifyContent: "end" }}>
        <Button size="sm" variant="secondary">
          Cancel
        </Button>
        <Button size="sm">Save</Button>
      </div>
    </Panel>
  ),
  "store-button": () => <StoreButton store="app-store" href="#" />,
  "theme-switch": () => <ThemeSwitch storageKey={null} defaultMode="light" target={null} />,
  tour: () => (
    <Panel>
      <strong>Search</strong>
      <span>Find people here.</span>
      <div className="demo-row">
        <span>1 of 3</span>
        <Button size="sm">Next</Button>
      </div>
    </Panel>
  ),
  "utility-buttons": () => (
    <div className="demo-row">
      <BackButton />
      <CloseButton />
      <MoreButton />
    </div>
  ),
  "line-chart": () => <LineChart {...small} label="Line chart" data={quarters} x="x" series={two} />,
  "area-chart": () => (
    <AreaChart {...small} label="Area chart" data={quarters} x="x" series={two} stack="stacked" />
  ),
  "column-chart": () => <ColumnChart {...small} label="Column chart" data={quarters} x="x" series={two} />,
  "bar-chart": () => (
    <BarChart {...small} label="Bar chart" data={quarters.slice(0, 3)} x="x" series={two} stack="stacked" />
  ),
  "pie-chart": () => <PieChart {...small} label="Pie chart" data={parts} showValues="none" />,
  "donut-chart": () => (
    <DonutChart {...small} label="Donut chart" data={parts} showValues="none" centerValue="90" />
  ),
  gauge: () => <Gauge {...small} label="Gauge" value={72} shape="half" />,
  "activity-gauge": () => (
    <ActivityGauge
      {...small}
      label="Activity gauge"
      thickness={26}
      data={[
        { label: "A", value: 82 },
        { label: "B", value: 64 },
      ]}
    />
  ),
  "radar-chart": () => (
    <RadarChart
      {...small}
      label="Radar chart"
      data={[...quarters, { x: "Q5", a: 38, b: 40 }]}
      x="x"
      series={two}
      dots={false}
    />
  ),
  "scatter-chart": () => <ScatterChart {...small} label="Scatter chart" data={dots} />,
  "bubble-chart": () => <BubbleChart {...small} label="Bubble chart" data={dots} maxRadius={40} />,
  heatmap: () => (
    <Heatmap
      {...small}
      label="Heatmap"
      data={["A", "B", "C"].flatMap((y, r) =>
        ["1", "2", "3", "4", "5"].map((x, c) => ({ x, y, value: ((r * 3 + c * 2) % 7) + c })),
      )}
    />
  ),
  "waterfall-chart": () => (
    <WaterfallChart
      {...small}
      label="Waterfall chart"
      showValues={false}
      data={[
        { label: "In", value: 50 },
        { label: "Out", value: -20 },
        { label: "Left", total: true },
      ]}
    />
  ),
  "candlestick-chart": () => (
    <CandlestickChart
      {...small}
      label="Candlestick chart"
      data={[
        [4, 7],
        [7, 6],
        [6, 9],
        [9, 8],
        [8, 11],
        [11, 10],
        [10, 13],
      ].map(([open, close], i) => ({
        x: `2026-12-0${i + 1}`,
        open: open!,
        close: close!,
        high: Math.max(open!, close!) + 1,
        low: Math.min(open!, close!) - 1,
      }))}
    />
  ),
  "bullet-chart": () => (
    <BulletChart
      {...small}
      height={200}
      label="Bullet chart"
      showValues={false}
      data={[
        { label: "A", value: 70, target: 80, max: 100 },
        { label: "B", value: 55, target: 45, max: 100 },
      ]}
    />
  ),
  "box-plot": () => (
    <BoxPlot
      {...small}
      label="Box plot"
      data={[
        { label: "A", min: 2, q1: 4, median: 5, q3: 7, max: 9 },
        { label: "B", min: 4, q1: 6, median: 8, q3: 9, max: 12 },
      ]}
    />
  ),
  "workflow-graph": () => (
    <div style={{ zoom: 0.6 }}>
      <WorkflowGraph
        label="Workflow graph"
        stepWidth={110}
        stepHeight={48}
        steps={[
          { id: "a", label: "Build", status: "success" },
          { id: "b", label: "Test", status: "success", after: ["a"] },
          { id: "c", label: "Check", status: "running", after: ["a"] },
        ]}
      />
    </div>
  ),
};
