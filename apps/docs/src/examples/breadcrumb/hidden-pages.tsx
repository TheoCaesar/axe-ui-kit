import { Breadcrumb } from "@nexa-ui/react";

const items = [
  { label: "Home", href: "#home" },
  { label: "Shop", href: "#shop" },
  { label: "Clothing", href: "#clothing" },
  { label: "Shoes", href: "#shoes" },
  { label: "Runner 3" },
];

export default function HiddenPages() {
  return (
    <div className="demo-stack">
      <Breadcrumb items={items} maxItems={3} labels={{ nav: "With a menu" }} />
      <Breadcrumb items={items} maxItems={3} collapseMode="expand" labels={{ nav: "In place" }} />
    </div>
  );
}
