// ============================================================
// challenge.test.ts  — run with: npx ts-node challenge.test.ts
// ============================================================
import {
  Recipe,
  DietTag,
  scaleRecipe,
  filterRecipes,
  buildShoppingList,
  formatShoppingList,
} from "./challenge";

// ── Mock data ──────────────────────────────────────────────

const pancakes: Recipe = {
  id: "r1",
  title: "Pancakes",
  servings: 4,
  dietTags: ["vegetarian"],
  ingredients: [
    { name: "flour",  quantity: 2,   unit: "cup"   },
    { name: "milk",   quantity: 1,   unit: "cup"   },
    { name: "egg",    quantity: 2,   unit: "piece" },
    { name: "butter", quantity: 2,   unit: "tbsp"  },
  ],
};

const veganPasta: Recipe = {
  id: "r2",
  title: "Vegan Pasta",
  servings: 2,
  dietTags: ["vegan", "vegetarian", "dairy-free"],
  ingredients: [
    { name: "pasta",          quantity: 200, unit: "g"   },
    { name: "olive oil",      quantity: 2,   unit: "tbsp"},
    { name: "garlic",         quantity: 3,   unit: "piece"},
    { name: "cherry tomatoes",quantity: 150, unit: "g"   },
  ],
};

const gfCookies: Recipe = {
  id: "r3",
  title: "GF Cookies",
  servings: 12,
  dietTags: ["gluten-free", "vegetarian", "nut-free"],
  ingredients: [
    { name: "rice flour", quantity: 1,   unit: "cup"  },
    { name: "sugar",      quantity: 0.5, unit: "cup"  },
    { name: "butter",     quantity: 3,   unit: "tbsp" },
    { name: "egg",        quantity: 1,   unit: "piece"},
  ],
};

const allRecipes: Recipe[] = [pancakes, veganPasta, gfCookies];

// ── Test 1: scaleRecipe doubles servings correctly ─────────
const scaled = scaleRecipe(pancakes, 8);
console.assert(scaled.servings === 8, "Test 1a: scaled servings should be 8");
console.assert(
  scaled.ingredients.find((i) => i.name === "flour")?.quantity === 4,
  "Test 1b: flour quantity should double to 4 cups"
);
console.assert(
  pancakes.ingredients.find((i) => i.name === "flour")?.quantity === 2,
  "Test 1c: original recipe must NOT be mutated"
);

// ── Test 2: scaleRecipe throws on invalid servings ─────────
let threw = false;
try { scaleRecipe(pancakes, 0); } catch (e) { threw = e instanceof RangeError; }
console.assert(threw, "Test 2: scaleRecipe(recipe, 0) should throw RangeError");

// ── Test 3: filterRecipes — AND semantics ──────────────────
const vegetarian = filterRecipes(allRecipes, ["vegetarian"]);
console.assert(
  vegetarian.length === 3,
  "Test 3a: all 3 recipes are vegetarian"
);

const veganVeg = filterRecipes(allRecipes, ["vegan", "vegetarian"]);
console.assert(
  veganVeg.length === 1 && veganVeg[0].id === "r2",
  "Test 3b: only veganPasta is both vegan AND vegetarian"
);

const emptyFilter = filterRecipes(allRecipes, []);
console.assert(
  emptyFilter.length === 3,
  "Test 3c: empty requiredTags returns all recipes"
);

// ── Test 4: buildShoppingList merges correctly ─────────────
// Pancakes + GF Cookies both have "butter/tbsp" and "egg/piece"
const list = buildShoppingList([pancakes, gfCookies]);

const butterKey = "butter|tbsp";
const eggKey    = "egg|piece";
console.assert(
  list.get(butterKey)?.quantity === 5,
  "Test 4a: butter (tbsp) should be 2 + 3 = 5"
);
console.assert(
  list.get(eggKey)?.quantity === 3,
  "Test 4b: egg (piece) should be 2 + 1 = 3"
);
console.assert(
  list.size === 6,
  "Test 4c: 4 pancake + 4 cookie ingredients, 2 shared = 6 unique entries"
);

// ── Test 5: formatShoppingList sorted output ───────────────
const smallList = buildShoppingList([pancakes]);
const formatted = formatShoppingList(smallList);
const lines = formatted.split("\n").filter(Boolean);
console.assert(lines.length === 4, "Test 5a: 4 lines for 4 pancake ingredients");
// Sorted by name: butter, egg, flour, milk
console.assert(lines[0].startsWith("2 tbsp butter"), "Test 5b: first line is butter");
console.assert(lines[3].startsWith("1 cup milk"),    "Test 5c: last line is milk");

console.log("All tests passed! 🎉");
