import type { APIRoute } from "astro";
import { getCollection, render } from "astro:content";
import { getApi } from "../lib/api";
import { url } from "../lib/site";

/** One thing the search can find. Loaded when somebody opens the search. */
export interface SearchEntry {
  value: string;
  label: string;
  description?: string;
  group: string;
  keywords: string[];
}

export const GET: APIRoute = async () => {
  const pages: SearchEntry[] = [];
  const sections: SearchEntry[] = [];
  const names = (await getCollection("components")).sort((a, b) => a.data.title.localeCompare(b.data.title));
  const guides = (await getCollection("guides")).sort((a, b) => a.data.order - b.data.order);

  for (const [folder, group, list] of [
    ["components", "Components", names],
    ["docs", "Guides", guides],
  ] as const) {
    for (const page of list) {
      const { title, description, keywords } = page.data;
      const value = url(`${folder}/${page.id}/`);
      const api = "react" in page.data ? [...page.data.react, ...page.data.angular] : [];
      const props =
        "react" in page.data
          ? (page.data.reactApi ?? page.data.react).flatMap((name) =>
              getApi("react", name).entries.map((entry) => entry.name),
            )
          : [];
      pages.push({
        value,
        label: title,
        description,
        group,
        keywords: [...new Set([...keywords, ...api, ...props])],
      });
      const { headings } = await render(page);
      for (const heading of headings)
        if (!["Examples", "Keyboard", "Accessibility"].includes(heading.text))
          sections.push({
            value: `${value}#${heading.slug}`,
            label: `${title}: ${heading.text}`,
            group: "On the pages",
            keywords: [],
          });
    }
  }
  return new Response(JSON.stringify([...pages, ...sections]));
};
