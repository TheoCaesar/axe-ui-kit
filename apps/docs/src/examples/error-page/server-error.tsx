import { Button, ErrorPage, LinkButton } from "@nexa-ui/react";

export default function ServerError() {
  return (
    <ErrorPage code="500" headingLevel={3} hideCode reference="Error 7f3a-21">
      <Button>Try again</Button>
      <LinkButton href="#examples" variant="secondary">
        Go to the home page
      </LinkButton>
    </ErrorPage>
  );
}
