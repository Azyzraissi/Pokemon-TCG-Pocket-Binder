// Regenerates src/cardsdb.json and src/packsdb.json from the community card database.
// Usage: npm run update-cards
//
// Nothing is written unless every card has a working image and every pack is known.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import prettier from "prettier";

const DATABASE = "https://cdn.jsdelivr.net/npm/pokemon-tcg-pocket-database@latest/dist";
const LIMITLESS = "https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/pocket";
const CONCURRENCY = 16;
const MAX_PACK_WIDTH = 175;

const RARITIES = ["C", "U", "R", "RR", "AR", "SR", "SAR", "IM", "UR", "S", "SSR", "AN"];

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const readJson = (path) => JSON.parse(readFileSync(root(path), "utf8"));

async function request(url, method = "GET") {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { method, signal: AbortSignal.timeout(30_000) });
      if (response.status < 500 && response.status !== 429) return response;
      throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      if (attempt === 4) throw new Error(`${url}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
  }
}

async function fetchJson(file) {
  const response = await request(`${DATABASE}/${file}`);
  if (!response.ok) throw new Error(`Could not download ${file}: HTTP ${response.status}`);
  return response.json();
}

async function exists(url) {
  return (await request(url, "HEAD")).ok;
}

async function mapLimit(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await task(items[index]);
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

const shortCode = (set) => set.replace("PROMO-", "P");
const padded = (number) => (number < 0 ? String(number) : String(number).padStart(3, "0"));

// These URLs must stay in step with src/lib/cards.ts.
const limitlessUrls = ({ set, number }) => {
  const code = set.replace("PROMO-", "P-");
  return [
    `${LIMITLESS}/${code}/${code}_${padded(number)}_EN.webp`,
    `${LIMITLESS}/${code}/${code}_${padded(number)}_EN_SM.webp`,
  ];
};
const exchangeUrl = ({ set, number }) => `https://cdn.pokemon-tcg.exchange/images/cards-by-set/${set}/${number}.webp`;

/** Returns the "img" value of a card, or null when no image exists. */
async function findImage(card, known, override) {
  const found = card.number > 0 && (await Promise.all(limitlessUrls(card).map(exists))).every(Boolean);
  if (found) return override ?? (known?.startsWith("https://") ? known : "limitless");
  return (await exists(exchangeUrl(card))) ? "exchange" : null;
}

// Shown at half the pixel size, so artwork stays sharp on Retina displays.
function displaySize(asset) {
  if (!existsSync(root(`assets/${asset}`))) return {};
  const png = readFileSync(root(`assets/${asset}`));
  const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  const shown = Math.min(Math.round(width / 2), MAX_PACK_WIDTH);
  return { width: shown, height: Math.round((shown * height) / width) };
}

function buildPacks(sets, icons, problems) {
  const packs = [];
  for (const set of sets) {
    const isPromo = set.code.startsWith("PROMO-");
    const expansion = set.name.en;
    for (const key of isPromo ? [null] : set.packs) {
      const label = key?.replace(`${expansion} `, "");
      const slug = key ? `${set.code}-${label}` : shortCode(set.code);
      const img = `packs/${slug.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      const id = key ? `${set.code} ${key}` : set.code;
      for (const asset of [img, icons[id]]) {
        if (!asset) problems.push(`${id}: add an icon to scripts/overrides.json`);
        else if (!existsSync(root(`assets/${asset}`))) problems.push(`${id}: add the image assets/${asset}`);
      }
      packs.push({
        id,
        set: set.code,
        pack: key,
        name: set.packs.length === 1 || isPromo ? expansion : label,
        expansion,
        releaseDate: set.releaseDate,
        img,
        ...displaySize(img),
        icon: icons[id],
      });
    }
  }
  return packs;
}

const [sourceCards, sourceSets] = await Promise.all([fetchJson("cards.json"), fetchJson("sets.json")]);
const overrides = readJson("scripts/overrides.json");
const previous = new Map(readJson("src/cardsdb.json").map((card) => [card.id, card.img]));

const sets = Object.values(sourceSets).flat();
const setsByCode = new Map(sets.map((set) => [set.code, set]));
const problems = [];

let done = 0;
const cards = await mapLimit(sourceCards, CONCURRENCY, async (source) => {
  const id = `${shortCode(source.set)} ${padded(source.number)}`;
  const set = setsByCode.get(source.set);
  const packs = source.packs ?? [];

  if (!RARITIES.includes(source.rarity)) problems.push(`${id}: unknown rarity ${source.rarity}`);
  if (!set) problems.push(`${id}: unknown set ${source.set}`);
  for (const pack of packs) if (!set?.packs.includes(pack)) problems.push(`${id}: unknown pack ${pack}`);

  const img = await findImage(source, previous.get(id), overrides.images[id]);
  if (!img) problems.push(`${id}: no image found`);
  if (++done % 500 === 0) console.log(`${done}/${sourceCards.length} cards checked`);

  return {
    id,
    set: source.set,
    number: source.number,
    name: source.name,
    // Promo cards are printed without a rarity.
    rarity: source.set.startsWith("PROMO-") ? "PROMO" : source.rarity,
    packs,
    ...(overrides.origins[id] && { origin: overrides.origins[id] }),
    img,
  };
});

const ids = new Set();
for (const { id } of cards) {
  if (ids.has(id)) problems.push(`${id}: duplicate`);
  ids.add(id);
}
for (const set of sets) {
  const count = cards.filter((card) => card.set === set.code).length;
  if (set.count ? count !== set.count : count === 0)
    problems.push(`${set.code}: ${count} cards, expected ${set.count}`);
}

const packs = buildPacks(sets, overrides.icons, problems);

if (problems.length) {
  console.error(`Nothing was written. ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

const setOrder = new Map(sets.map((set, index) => [set.code, index]));
cards.sort((a, b) => setOrder.get(a.set) - setOrder.get(b.set) || a.number - b.number);

const options = await prettier.resolveConfig(root("src/cardsdb.json"));
for (const [path, data] of [
  ["src/cardsdb.json", cards],
  ["src/packsdb.json", packs],
]) {
  // Starting each object on one line lets Prettier keep short ones there.
  const lines = `[\n${data.map((item) => `  ${JSON.stringify(item)}`).join(",\n")}\n]\n`;
  writeFileSync(root(path), await prettier.format(lines, { ...options, parser: "json" }));
}

console.log(`${cards.length} cards in ${sets.length} sets, ${packs.length} packs.`);
