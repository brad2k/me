import { getCollection } from "astro:content";

/**
 * The one source of truth for which projects exist and in what order. The Work
 * grid, the project routes, and the pager all use it, so they can't disagree.
 * Drafts show in `astro dev` and are left out of production builds.
 */
export async function getSortedProjects() {
  const projects = await getCollection(
    "projects",
    ({ data }) => !(import.meta.env.PROD && data.draft),
  );

  return projects.sort((a, b) => a.data.order - b.data.order);
}
