import { createContext, useContext, type ReactNode } from "react";
import { findParent, type Folder, type Node, type Root } from "fumadocs-core/page-tree";
import { Card, Cards } from "./fumadocs-components";

export type PageCard = {
  title: ReactNode;
  description?: ReactNode;
  href: string;
};

const PageCardsContext = createContext<PageCard[]>([]);

export function PageCardsProvider({ cards, children }: { cards: PageCard[]; children: ReactNode }) {
  return <PageCardsContext value={cards}>{children}</PageCardsContext>;
}

function folderIndex(folder: Folder) {
  return (
    folder.index ??
    folder.children.find(
      (node): node is Extract<Node, { type: "page" }> =>
        node.type === "page" && /(^|\/)index(?:\.(?:en|ja))?\.mdx?$/.test(node.$ref ?? ""),
    )
  );
}

function toPageCard(node: Node): PageCard | null {
  if (node.type === "separator") return null;
  if (node.type === "page") {
    return { title: node.name, description: node.description, href: node.url };
  }
  const index = folderIndex(node);
  return index
    ? { title: node.name, description: node.description ?? index.description, href: index.url }
    : null;
}

export function getPageCards(tree: Root, currentUrl: string): PageCard[] {
  const parent = findParent(tree, currentUrl);
  if (!parent) return [];
  return parent.children.flatMap((node) => {
    const card = toPageCard(node);
    return card && card.href !== currentUrl ? [card] : [];
  });
}

export function PageCards() {
  const cards = useContext(PageCardsContext);
  if (!cards.length) return null;
  return (
    <Cards>
      {cards.map((card) => (
        <Card key={card.href} title={card.title} href={card.href}>
          {card.description}
        </Card>
      ))}
    </Cards>
  );
}
