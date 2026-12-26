import cardsData from "../cardsdb.json";
import packsData from "../packsdb.json";

export type Card = {
  id: string;
  set: string;
  number: number;
  name: string;
  rarity: string;
  packs: string[];
  /** How the card is obtained when it is not simply pulled from a pack. */
  origin?: string;
  /** Large image: "limitless", "limitless-small", "exchange", or a full URL. */
  img: string;
};

export type Pack = {
  id: string;
  set: string;
  /** Pack name used by the cards, or null when the entry covers a whole promo series. */
  pack: string | null;
  name: string;
  expansion: string;
  releaseDate: string;
  img: string;
  width: number;
  height: number;
  icon: string;
};

export type CardGroup = { title?: string; cards: Card[] };

export const allCards: Card[] = cardsData;
export const allPacks: Pack[] = packsData;

export const rarities: Record<string, { symbol: string; label: string }> = {
  C: { symbol: "◇", label: "Common" },
  U: { symbol: "◇◇", label: "Uncommon" },
  R: { symbol: "◇◇◇", label: "Rare" },
  RR: { symbol: "◇◇◇◇", label: "Double Rare" },
  AR: { symbol: "★", label: "Art Rare" },
  SR: { symbol: "★★", label: "Super Rare" },
  SAR: { symbol: "★★", label: "Special Art Rare" },
  IM: { symbol: "★★★", label: "Immersive Rare" },
  S: { symbol: "✸", label: "Shiny" },
  SSR: { symbol: "✸✸", label: "Double Shiny" },
  UR: { symbol: "👑", label: "Crown Rare" },
  AN: { symbol: "Anomaly", label: "Anomaly" },
  PROMO: { symbol: "Promo", label: "Promo" },
};

export function rarityTitle(rarity: string) {
  const { symbol, label } = rarities[rarity];
  return symbol === label ? label : `${symbol} ${label}`;
}

const expansions = new Map(allPacks.map((pack) => [pack.set, pack.expansion]));

export function expansionOf(card: Card) {
  return expansions.get(card.set) ?? card.set;
}

export function isPromo(set: string) {
  return set.startsWith("PROMO-");
}

// These URLs must stay in step with scripts/update-cards.mjs.
function limitlessUrl(card: Card, suffix: string) {
  const code = card.set.replace("PROMO-", "P-");
  const number = String(card.number).padStart(3, "0");
  return `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/pocket/${code}/${code}_${number}_${suffix}.webp`;
}

export function largeImage(card: Card) {
  if (card.img.startsWith("https://")) return card.img;
  return card.img === "limitless" ? limitlessUrl(card, "EN") : thumbnail(card);
}

/** Same dimensions as the large image but lighter. Also the first to receive artwork corrections. */
export function thumbnail(card: Card) {
  if (card.img === "exchange") {
    return `https://cdn.pokemon-tcg.exchange/images/cards-by-set/${card.set}/${card.number}.webp`;
  }
  return limitlessUrl(card, "EN_SM");
}

/** Where to get the card, for example "Mewtwo", "Vol. 1 (Event)" or "Shop". */
export function howToGet(card: Card) {
  const packs = card.packs.join(", ");
  if (packs) return card.origin ? `${packs} (${card.origin})` : packs;
  return card.origin ?? (isPromo(card.set) ? "Promo, not found in packs" : "Not found in packs");
}

/** Cards of one pack, or every card when no pack is given, in display order. */
export function cardsIn(pack?: Pack): Card[] {
  if (!pack) return allCards;
  const key = pack.pack;
  if (key) return allCards.filter((card) => card.set === pack.set && card.packs.includes(key));

  // Promo series: keep each volume together, then the cards that are not in a volume.
  const volume = (card: Card) => Number(card.packs[0]?.match(/\d+$/)?.[0] ?? Infinity);
  const cards = allCards.filter((card) => card.set === pack.set);
  return cards.sort((a, b) => (volume(a) === volume(b) ? a.number - b.number : volume(a) - volume(b)));
}

/** "Pokédex", "pokedex", "Farfetch’d" and "farfetch'd" should all match. */
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .toLowerCase();
}

const searchIndex = new Map(
  allCards.map((card) => [
    card.id,
    normalize(`${card.name} ${card.id} ${card.set}-${card.number} ${card.set} ${card.number} ${expansionOf(card)}`),
  ]),
);

export function filterCards(cards: Card[], searchText: string, rarity: string) {
  const words = normalize(searchText).split(/\s+/).filter(Boolean);
  return cards.filter((card) => {
    if (rarity && card.rarity !== rarity) return false;
    const text = searchIndex.get(card.id) ?? "";
    return words.every((word) => text.includes(word));
  });
}

/** Splits already ordered cards into titled sections. */
export function groupCards(cards: Card[], pack?: Pack): CardGroup[] {
  if (pack?.pack) return [{ cards }];
  const groups: CardGroup[] = [];
  for (const card of cards) {
    const title = pack ? (card.packs[0] ?? "Not found in packs") : expansionOf(card);
    const last = groups.at(-1);
    if (last?.title === title) last.cards.push(card);
    else groups.push({ title, cards: [card] });
  }
  return groups;
}
