import { Pagination } from "@nexa-ui/react";

export default function Table() {
  return (
    <Pagination
      total={243}
      variant="outline"
      size="sm"
      showRange
      showJump
      showFirstLast
      pageSizeOptions={[10, 25, 50]}
    />
  );
}
