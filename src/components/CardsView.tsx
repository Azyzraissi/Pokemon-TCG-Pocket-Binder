import { useMemo, useState } from "react";
import { Action, ActionPanel, Grid, Icon, List } from "@raycast/api";
import { useCachedState } from "@raycast/utils";
import { Card, Pack, cardsIn, filterCards, groupCards, rarities, rarityTitle, thumbnail } from "../lib/cards";
import CardDetail, { CopyActions, cardMarkdown } from "./CardDetail";

const PAGE_SIZE = 60;

type Layout = "grid" | "list";

export default function CardsView({ pack }: { pack?: Pack }) {
  const [layout, setLayout] = useCachedState<Layout>("layout", "grid");
  const [searchText, setSearchText] = useState("");
  const [rarity, setRarity] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const cards = useMemo(() => cardsIn(pack), [pack]);
  const matches = useMemo(() => filterCards(cards, searchText, rarity), [cards, searchText, rarity]);
  const groups = useMemo(() => groupCards(matches.slice(0, visibleCount), pack), [matches, visibleCount, pack]);
  const availableRarities = useMemo(() => {
    const present = new Set(cards.map((card) => card.rarity));
    return Object.keys(rarities).filter((key) => present.has(key));
  }, [cards]);

  // Both layouts share the same search, filter and pagination.
  const viewProps = {
    navigationTitle: pack?.name ?? "All Cards",
    searchBarPlaceholder: "Search by name, number or set...",
    filtering: false,
    searchText,
    onSearchTextChange: (text: string) => {
      setSearchText(text);
      setVisibleCount(PAGE_SIZE);
    },
    pagination: {
      pageSize: PAGE_SIZE,
      hasMore: visibleCount < matches.length,
      onLoadMore: () => setVisibleCount((count) => count + PAGE_SIZE),
    },
  };
  const dropdownProps = {
    tooltip: "Filter by Rarity",
    value: rarity,
    onChange: (value: string) => {
      setRarity(value);
      setVisibleCount(PAGE_SIZE);
    },
  };

  const actions = (card: Card) => (
    <ActionPanel>
      <Action.Push title="View Card" icon="cards.png" target={<CardDetail card={card} />} />
      <Action
        title={layout === "grid" ? "Show as List" : "Show as Grid"}
        icon={layout === "grid" ? Icon.List : Icon.AppWindowGrid3x3}
        shortcut={{ modifiers: ["cmd", "shift"], key: "v" }}
        onAction={() => setLayout(layout === "grid" ? "list" : "grid")}
      />
      <CopyActions card={card} />
    </ActionPanel>
  );

  if (layout === "list") {
    return (
      <List
        {...viewProps}
        isShowingDetail={matches.length > 0}
        searchBarAccessory={
          <List.Dropdown {...dropdownProps}>
            <List.Dropdown.Item title="All Rarities" value="" />
            {availableRarities.map((key) => (
              <List.Dropdown.Item key={key} title={rarityTitle(key)} value={key} />
            ))}
          </List.Dropdown>
        }
      >
        <List.EmptyView title="No Cards Found" icon="new-card.png" />
        {groups.map((group) => (
          <List.Section key={group.title ?? "cards"} title={group.title}>
            {group.cards.map((card) => (
              <List.Item
                key={card.id}
                title={card.name}
                subtitle={card.id}
                accessories={[{ text: rarities[card.rarity].symbol, tooltip: rarities[card.rarity].label }]}
                detail={<List.Item.Detail markdown={cardMarkdown(card)} />}
                actions={actions(card)}
              />
            ))}
          </List.Section>
        ))}
      </List>
    );
  }

  return (
    <Grid
      {...viewProps}
      columns={5}
      aspectRatio="3/4"
      fit={Grid.Fit.Contain}
      searchBarAccessory={
        <Grid.Dropdown {...dropdownProps}>
          <Grid.Dropdown.Item title="All Rarities" value="" />
          {availableRarities.map((key) => (
            <Grid.Dropdown.Item key={key} title={rarityTitle(key)} value={key} />
          ))}
        </Grid.Dropdown>
      }
    >
      <Grid.EmptyView title="No Cards Found" icon="new-card.png" />
      {groups.map((group) => (
        <Grid.Section key={group.title ?? "cards"} title={group.title}>
          {group.cards.map((card) => (
            <Grid.Item
              key={card.id}
              title={card.name}
              subtitle={`${card.id}  ${rarities[card.rarity].symbol}`}
              content={{ source: thumbnail(card), fallback: "pack-icon.png" }}
              actions={actions(card)}
            />
          ))}
        </Grid.Section>
      ))}
    </Grid>
  );
}
