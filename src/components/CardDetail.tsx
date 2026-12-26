import { Action, ActionPanel, Detail } from "@raycast/api";
import { Card, expansionOf, howToGet, largeImage, rarityTitle } from "../lib/cards";

export function cardMarkdown(card: Card) {
  return `<img src="${largeImage(card)}" alt="${card.name}" width="250" height="348" />`;
}

export function CopyActions({ card }: { card: Card }) {
  return (
    <ActionPanel.Section>
      <Action.CopyToClipboard
        title="Copy Card Name"
        content={card.name}
        shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
      />
      <Action.CopyToClipboard
        title="Copy Image Link"
        content={largeImage(card)}
        shortcut={{ modifiers: ["cmd", "shift"], key: "l" }}
      />
    </ActionPanel.Section>
  );
}

export default function CardDetail({ card }: { card: Card }) {
  return (
    <Detail
      navigationTitle={card.name}
      markdown={cardMarkdown(card)}
      metadata={
        <Detail.Metadata>
          <Detail.Metadata.Label title="Name" text={card.name} />
          <Detail.Metadata.Label title="Number" text={card.id} />
          <Detail.Metadata.Label title="Rarity" text={rarityTitle(card.rarity)} />
          <Detail.Metadata.Separator />
          <Detail.Metadata.Label title="Expansion" text={expansionOf(card)} />
          <Detail.Metadata.Label title="How to Get" text={howToGet(card)} icon="shop.png" />
        </Detail.Metadata>
      }
      actions={
        <ActionPanel>
          <CopyActions card={card} />
        </ActionPanel>
      }
    />
  );
}
