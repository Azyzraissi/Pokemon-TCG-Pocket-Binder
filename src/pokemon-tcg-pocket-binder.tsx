import { Action, ActionPanel, List } from "@raycast/api";
import CardsView from "./components/CardsView";
import { Pack, allCards, allPacks, isPromo } from "./lib/cards";

const seriesTitles: Record<string, string> = { S: "Special" };

/** Packs by series, newest first, with the promos at the end of each series. */
function packsBySeries() {
  const packs = [...allPacks].sort(
    (a, b) => Number(isPromo(a.set)) - Number(isPromo(b.set)) || b.releaseDate.localeCompare(a.releaseDate),
  );
  const series = new Map<string, Pack[]>();
  for (const pack of packs) {
    const key = pack.set.replace("PROMO-", "")[0];
    series.set(key, [...(series.get(key) ?? []), pack]);
  }
  return [...series].map(([key, packs]) => ({ title: seriesTitles[key] ?? `Series ${key}`, packs }));
}

const series = packsBySeries();
const latest = series[0].packs[0];
const expansionCount = new Set(allPacks.map((pack) => pack.set)).size;

function packMarkdown(pack: Pack) {
  return `<img src="${pack.img}" alt="${pack.name}" width="${pack.width}" height="${pack.height}" />`;
}

const allCardsMarkdown = `# All Cards

**${allCards.length.toLocaleString("en-US")}** cards from **${expansionCount}** expansions.

Latest expansion: **${latest.expansion}** (${latest.set})`;

export default function Command() {
  return (
    <List searchBarPlaceholder="Search packs..." isShowingDetail navigationTitle="All Packs">
      <List.Item
        title="All Cards"
        icon="pack-icon.png"
        detail={<List.Item.Detail markdown={allCardsMarkdown} />}
        actions={
          <ActionPanel>
            <Action.Push title="View All Cards" icon="cards.png" target={<CardsView />} />
          </ActionPanel>
        }
      />
      {series.map(({ title, packs }) => (
        <List.Section key={title} title={title}>
          {packs.map((pack) => (
            <List.Item
              key={pack.id}
              title={pack.name}
              subtitle={pack.name === pack.expansion ? undefined : pack.expansion}
              keywords={[pack.set, ...pack.expansion.split(" ")]}
              icon={pack.icon}
              accessories={isPromo(pack.set) ? [] : [{ tag: pack.set }]}
              detail={<List.Item.Detail markdown={packMarkdown(pack)} />}
              actions={
                <ActionPanel>
                  <Action.Push title="View Cards" icon="cards.png" target={<CardsView pack={pack} />} />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      ))}
    </List>
  );
}
