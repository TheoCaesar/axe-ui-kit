import { OfflineBanner, Switch } from "@nexa-ui/react";
import { useState } from "react";

export default function TryIt() {
  const [online, setOnline] = useState(false);
  return (
    <div className="demo-stack">
      <Switch checked={online} onCheckedChange={setOnline}>
        There is internet
      </Switch>
      <OfflineBanner placement="static" online={online} onRetry={() => setOnline(true)} />
    </div>
  );
}
