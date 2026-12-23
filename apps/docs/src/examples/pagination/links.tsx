import { Pagination } from "@nexa-ui/react";

const getHref = (page: number) => `?page=${page}`;

export default function Links() {
  return <Pagination count={8} getHref={getHref} />;
}
