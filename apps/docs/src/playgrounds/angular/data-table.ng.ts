import { Component } from "@angular/core";
import { NEXA_DATA_TABLE } from "@nexa-ui/angular";
import type { DataTableColumn } from "@nexa-ui/core";
import { people, toEuro, type Person } from "../../examples/data-table/people";
import { Play } from "../play.ng";

@Component({
  selector: "play-data-table",
  imports: [NEXA_DATA_TABLE],
  template: `
    <nexa-data-table
      ariaLabel="People"
      [columns]="columns"
      [data]="people"
      [variant]="args().variant"
      [size]="args().size"
      [selection]="args().selection"
      [paginationPosition]="args().paginationPosition"
      [paginationAlign]="args().paginationAlign"
      [scrollBody]="args().scrollBody"
      [showSearch]="args().showSearch"
      [showColumns]="args().showColumns"
      [showDensity]="args().showDensity"
      [showExport]="args().showExport"
      [showTotals]="args().showTotals"
      [columnMenu]="args().columnMenu"
      [groupable]="args().groupable"
      [resizable]="args().resizable"
      [reorderable]="args().reorderable"
      [pinnable]="args().pinnable"
      [striped]="args().striped"
      [gridLines]="args().gridLines"
      [loading]="args().loading"
    />
  `,
})
export default class PlayDataTable extends Play {
  readonly people = people;
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name", filter: "text" },
    { id: "team", header: "Team", filter: "select" },
    { id: "city", header: "City", filter: "select" },
    { id: "started", header: "Started", filter: "date" },
    { id: "salary", header: "Salary", align: "end", aggregate: "sum", format: toEuro },
  ];
}
