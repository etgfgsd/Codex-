export type Goods = Record<string, number>;
export const stock: Goods = {
  timber: 12,
  firewood: 9,
  planks: 4,
  stone: 8,
  iron: 0,
  grain: 0,
  flour: 0,
  bread: 18,
  meat: 0,
  berries: 16,
  clothing: 2,
  tools: 4,
  water: 24,
};
export const recipes: Record<string, [Goods, Goods, string]> = {
  "Logging camp": [{}, { timber: 4 }, "Chopping"],
  Woodcutter: [{ timber: 1 }, { firewood: 6 }, "Splitting"],
  Well: [{}, { water: 12 }, "Drawing water"],
  Farm: [{ water: 1 }, { grain: 10 }, "Harvesting"],
  Mill: [{ grain: 4 }, { flour: 5 }, "Grinding"],
  Bakery: [{ flour: 3, water: 1, firewood: 1 }, { bread: 10 }, "Baking"],
  Sawmill: [{ timber: 2 }, { planks: 5 }, "Sawing"],
  "Hunting lodge": [{}, { meat: 5 }, "Hunting"],
  Workshop: [{ planks: 1, grain: 1 }, { clothing: 2 }, "Weaving"],
  Blacksmith: [{ iron: 1, firewood: 1 }, { tools: 3 }, "Forging"],
  Market: [{ berries: 2 }, {}, "Trading"],
  Tavern: [{ grain: 1 }, {}, "Brewing"],
  Church: [{}, {}, "Praying"],
};
export const costs: Record<string, Goods> = {
  Tent: { timber: 2 },
  House: { timber: 4, planks: 3, stone: 2 },
  Well: { stone: 4, timber: 1 },
  "Logging camp": { timber: 3 },
  Woodcutter: { timber: 3 },
  "Hunting lodge": { timber: 4 },
  Farm: { timber: 4 },
  Granary: { timber: 5, planks: 2 },
  Storehouse: { timber: 5, stone: 3 },
  Sawmill: { timber: 5, stone: 2 },
  Mill: { timber: 4, stone: 4 },
  Workshop: { planks: 4 },
  Blacksmith: { stone: 6, planks: 3 },
  Bakery: { stone: 5, planks: 2 },
  Market: { timber: 3 },
  Tavern: { planks: 6, stone: 4 },
  Church: { stone: 10, planks: 6 },
  Road: { stone: 1 },
};
export const has = (a: Goods, b: Goods) =>
  Object.keys(b).every((k) => a[k] >= b[k]);
export function add(a: Goods, b: Goods, n = 1) {
  for (const k in b) a[k] = (a[k] || 0) + n * b[k];
}
export const sum = (g: Goods) => Object.values(g).reduce((a, b) => a + b, 0);
