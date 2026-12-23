import { Avatar, Skeleton, Switch } from "@nexa-ui/react";
import { useState } from "react";

export default function Content() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="demo-stack">
      <Switch checked={loading} onCheckedChange={setLoading}>
        Loading
      </Switch>
      <div className="demo-row" aria-busy={loading}>
        <Skeleton variant="circular" loading={loading}>
          <Avatar name="Ada Lovelace" />
        </Skeleton>
        <Skeleton loading={loading}>
          <strong>Ada Lovelace</strong>
        </Skeleton>
      </div>
    </div>
  );
}
