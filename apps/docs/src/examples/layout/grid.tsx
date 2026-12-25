import { Card, CardBody, Grid, GridItem } from "@nexa-ui/react";

export default function LayoutGridDemo() {
  return (
    <Grid minWidth="140px" gap="md">
      <GridItem span="full">
        <Card size="sm">
          <CardBody>The whole row</CardBody>
        </Card>
      </GridItem>
      <Card size="sm">
        <CardBody>One</CardBody>
      </Card>
      <Card size="sm">
        <CardBody>Two</CardBody>
      </Card>
      <Card size="sm">
        <CardBody>Three</CardBody>
      </Card>
    </Grid>
  );
}
