import { PageHeader } from "@nexa-ui/react";
import { useState } from "react";

export default function PageHeaderBackDemo() {
  const [title, setTitle] = useState("Invoice 1041");
  return (
    <PageHeader
      headingLevel={3}
      title={title}
      backLabel="All invoices"
      onBack={() => setTitle("All invoices")}
    />
  );
}
