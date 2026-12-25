import { DescriptionItem, DescriptionList } from "@nexa-ui/react";

export default function Columns() {
  return (
    <DescriptionList layout="stacked" columns={2} variant="filled">
      <DescriptionItem label="Account holder">Ada Lovelace</DescriptionItem>
      <DescriptionItem label="Opened on">3 March 2021</DescriptionItem>
      <DescriptionItem label="Address" wide>
        12 Example Street, Amsterdam
      </DescriptionItem>
    </DescriptionList>
  );
}
