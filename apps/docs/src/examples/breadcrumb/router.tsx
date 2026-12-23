import { Breadcrumb } from "@nexa-ui/react";
import { useState } from "react";

const icons = {
  home: "M3 11l9-8 9 8M5 9.5V21h14V9.5",
  file: "M14 3H6v18h12V7zM14 3v4h4",
};

export default function Router() {
  const [last, setLast] = useState("");
  return (
    <div className="demo-stack">
      <Breadcrumb
        items={[
          { label: "Home", href: "/", icon: icons.home, iconOnly: true },
          { label: "Documents", href: "/documents", icon: icons.file },
          { label: "Report" },
        ]}
        onItemClick={(item, event) => {
          event.preventDefault();
          // With a router: navigate(item.href)
          setLast(item.label);
        }}
      />
      <span>{last ? `Go to ${last}` : "Press an item"}</span>
    </div>
  );
}
