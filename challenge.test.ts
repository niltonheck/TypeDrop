// challenge.test.ts
import {
  scaleRecipe,
  filterByDiet,
  buildShoppingList,
  commonDietaryTags,
  type Recipe,
  type DietaryTag,
} from "./challenge";

// ── Mock Data ────────────────────────────────────────────────

const pancakes: Recipe = {
  id: "r1",
  title: "Fluffy Pancakes",
  servings: 4,
  ingredients: [
    { name: "flour",  amount: 200, unit: "g"   },
    { name: "milk",   amount: 300, unit: "ml"  },
    { name: "egg",    amount: 2,   unit: "piece"},
    { name: "butter", amount: 2,   unit: "tbsp"},
  ],
  tags: ["vegetarian"],
};

const veganSalad: Recipe = {
  id: "r2",
  title: "Vegan Caesar Salad",
  servings: 2,
  ingredients: [
    { name: "romaine lettuce", amount: 1,   unit: "piece" },
    { name: "olive oil",       amount: 3,   unit: "tbsp"  },
    { name: "lemon juice",     amount: 2,   unit: "tbsp"  },
  ],
  tags: ["vegan", "vegetarian", "gluten-free", "dairy-free"],
};

const gfCookies: Recipe = {
  id: "r3",
  title: "Gluten-Free Cookies",
  servings: 12,
  ingredients: [
    { name: "almond flour", amount: 240, unit: "g"   },
    { name: "butter",       amount: 115, unit: "g"   },
    { name: "sugar",        amount: 100, unit: "g"   },
  ],
  tags: ["vegetarian", "gluten-free"],
};

// ── Test 1: scaleRecipe doubles quantities ───────────────────
const scaled = scaleRecipe(pancakes, 8); // double the recipe
console.assert(
  scaled.length === 4,
  "T1a FAIL: scaled should have 4 ingredients"
);
console.assert(
  scaled.find(i => i.name === "flour")?.scaledAmount === 400,
  "T1b FAIL: flour should scale from 200 g (4 srv) → 400 g (8 srv)"
);
console.assert(
  scaled.find(i => i.name === "milk")?.scaledAmount === 600,
  "T1c FAIL: milk should scale from 300 ml (4 srv) → 600 ml (8 srv)"
);
// Original field preserved
console.assert(
  scaled.find(i => i.name === "flour")?.unit === "g",
  "T1d FAIL: unit field must be preserved on ScaledIngredient"
);

// ── Test 2: scaleRecipe throws on invalid servings ───────────
let threw = false;
try { scaleRecipe(pancakes, 0); } catch { threw = true; }
console.assert(threw, "T2 FAIL: scaleRecipe(_, 0) must throw");

// ── Test 3: filterByDiet ─────────────────────────────────────
const all = [pancakes, veganSalad, gfCookies];

const vegetarianOnly = filterByDiet(all, ["vegetarian"]);
console.assert(
  vegetarianOnly.length === 3,
  "T3a FAIL: all 3 recipes are vegetarian"
);

const veganAndGF = filterByDiet(all, ["vegan", "gluten-free"]);
console.assert(
  veganAndGF.length === 1 && veganAndGF[0].id === "r2",
  "T3b FAIL: only veganSalad is both vegan AND gluten-free"
);

const emptyFilter = filterByDiet(all, []);
console.assert(
  emptyFilter.length === 3,
  "T3c FAIL: empty filterTags should return all recipes"
);

// ── Test 4: buildShoppingList consolidates & sorts ───────────
// pancakes × 4 servings (1× original) + gfCookies × 6 servings (0.5×)
// butter: 2 tbsp (pancakes) + 57.5 g (cookies) — different units, NOT merged
// butter (g) from cookies: 115/12 * 6 = 57.5
const list = buildShoppingList([
  { recipe: pancakes,   targetServings: 4  },
  { recipe: gfCookies,  targetServings: 6  },
]);

const butterTbsp = list.find(e => e.name === "butter" && e.unit === "tbsp");
const butterG    = list.find(e => e.name === "butter" && e.unit === "g");

console.assert(
  butterTbsp !== undefined && Math.abs(butterTbsp.totalAmount - 2) < 0.001,
  "T4a FAIL: butter (tbsp) from pancakes should total 2"
);
console.assert(
  butterG !== undefined && Math.abs(butterG.totalAmount - 57.5) < 0.001,
  "T4b FAIL: butter (g) from gfCookies (6 srv) should total 57.5"
);

// Sorted alphabetically
const names = list.map(e => e.name + "|" + e.unit);
const sorted = [...names].sort();
console.assert(
  JSON.stringify(names) === JSON.stringify(sorted),
  "T4c FAIL: shopping list must be sorted alphabetically by name"
);

// ── Test 5: commonDietaryTags ────────────────────────────────
const common = commonDietaryTags([pancakes, veganSalad, gfCookies]);
console.assert(
  common.length === 1 && common.includes("vegetarian" as DietaryTag),
  "T5a FAIL: only 'vegetarian' is shared by all three recipes"
);
console.assert(
  commonDietaryTags([]).length === 0,
  "T5b FAIL: empty input should return []"
);

console.log("All tests passed! 🎉");
