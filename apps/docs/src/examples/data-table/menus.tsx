import { DataTable, Menu, MenuContent, MenuItem, MenuTrigger, type DataTableColumnDef } from "@nexa-ui/react";
import { people, type Person } from "./people";

/** The same items for the button and for the right-click. */
const items = (row: Person) => (
  <>
    <MenuItem onClick={() => alert(`Edit ${row.name}`)}>Edit</MenuItem>
    <MenuItem color="danger" onClick={() => alert(`Delete ${row.name}`)}>
      Delete
    </MenuItem>
  </>
);

const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name" },
  { id: "team", header: "Team" },
  { id: "city", header: "City" },
  {
    id: "actions",
    header: "Actions",
    actions: true,
    cell: (row) => (
      <Menu>
        <MenuTrigger iconOnly size="sm" variant="ghost" aria-label={`More actions for ${row.name}`}>
          ⋯
        </MenuTrigger>
        <MenuContent placement="bottom-end">{items(row)}</MenuContent>
      </Menu>
    ),
  },
];

export default function Menus() {
  return (
    <DataTable
      aria-label="People"
      columns={columns}
      data={people}
      maxHeight={320}
      getRowLabel={(row) => row.name}
      rowMenu={items}
    />
  );
}
