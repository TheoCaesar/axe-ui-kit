import { getCollection } from "astro:content";
import { GROUPS } from "../content.config";

export const GITHUB = "https://github.com/TheoCaesar/axe-ui-kit";

/** A link within the site that also works when the site isn't at the root of its domain. */
export function url(path: string): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

export interface NavSection {
  title: string;
  links: { title: string; href: string }[];
}

/** Everything in the sidebar, in order. */
export async function getNavigation(): Promise<NavSection[]> {
  const guides = (await getCollection("guides")).sort((a, b) => a.data.order - b.data.order);
  const components = (await getCollection("components")).sort((a, b) =>
    a.data.title.localeCompare(b.data.title),
  );
  return [
    {
      title: "Getting started",
      links: guides.map((page) => ({ title: page.data.title, href: url(`docs/${page.id}/`) })),
    },
    ...GROUPS.map((group) => ({
      title: group,
      links: components
        .filter((page) => page.data.group === group)
        .map((page) => ({ title: page.data.title, href: url(`components/${page.id}/`) })),
    })),
  ];
}
