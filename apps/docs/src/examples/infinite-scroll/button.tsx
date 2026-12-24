import { InfiniteScroll, List, ListItem } from "@nexa-ui/react";
import { useState } from "react";

const cities = ["Accra", "Bergen", "Cusco", "Delft", "Essen", "Fukuoka", "Ghent", "Hanoi", "Izmir"];

export default function Button() {
  const [count, setCount] = useState(3);
  const load = async () => {
    // Your own request comes here. While the promise runs, it shows that it is loading.
    await new Promise((done) => setTimeout(done, 800));
    setCount((old) => old + 3);
  };
  return (
    <InfiniteScroll
      mode="button"
      hasMore={count < cities.length}
      onLoadMore={load}
      style={{ width: "18rem" }}
    >
      <List>
        {cities.slice(0, count).map((city) => (
          <ListItem key={city}>{city}</ListItem>
        ))}
      </List>
    </InfiniteScroll>
  );
}
