import { MenuItem, MenuSeparator, MoreButton } from "@nexa-ui/react";

export default function More() {
  return (
    <div className="demo-row">
      Report.pdf
      <MoreButton label="More actions for Report.pdf">
        <MenuItem>Rename</MenuItem>
        <MenuItem>Download</MenuItem>
        <MenuSeparator />
        <MenuItem color="danger">Delete</MenuItem>
      </MoreButton>
    </div>
  );
}
