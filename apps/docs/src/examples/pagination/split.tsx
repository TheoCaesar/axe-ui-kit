import { Pagination } from "@nexa-ui/react";

export default function Split() {
  return <Pagination total={243} align="split" showRange pageSizeOptions={[10, 25, 50]} />;
}
