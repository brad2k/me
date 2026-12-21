import Card from "./Card.astro";
import CardGrid from "./CardGrid.astro";
import Figure from "./Figure.astro";
import Heading2 from "./Heading2.astro";
import Heading3 from "./Heading3.astro";
import LabelList from "./LabelList.astro";
import List from "../ui/List";
import ListItem from "../ui/ListItem";

/** Available in every project's MDX without an import */
export const mdxComponents = {
  h2: Heading2,
  h3: Heading3,
  Card,
  CardGrid,
  Figure,
  LabelList,
  List,
  ListItem,
};
