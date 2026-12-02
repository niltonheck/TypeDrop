// challenge.test.ts — run with: npx ts-node challenge.test.ts
import {
  scaleRecipe,
  filterByDiet,
  buildShoppingList,
  quickRecipes,
  Recipe,
} from "./challenge";

// -----------------------------------------------------------
// MOCK DATA
// -----------------------------------------------------------

const pancakes: Recipe = {
  id: "r1",
  title: "Pancakes",
  servings: 4,
  prepTimeMinutes: 15,
  dietaryLabels: ["vegetarian"],
  ingredients: [
    { name: "Flour", amount: 200, unit: "g" },
    { name: "Milk",  amount: 300, unit: "ml" },
    { name: "Egg",   amount: 2,   unit: "piece" },
    { name: "Butter", amount: 30, unit: "g" },
  ],
};

const veganBowl: Recipe = {
  id: "r2",
  title: "Vegan Buddha Bowl",
  servings: 2,
  prepTimeMinutes: 20,
  dietaryLabels: ["vegan", "gluten-free", "dairy-free"],
  ingredients: [
    { name: "Chickpeas", amount: 200, unit: "g" },
    { name: "Spinach",   amount: 100, unit: "g" },
    { name: "Olive Oil", amount: 2,   unit: "tbsp" },
    { name: "Flour",     amount: 50,  unit: "g" },  // same name as pancakes — same unit
  ],
};

const smoothie: Recipe = {
  id: "r3",
  title: "Berry Smoothie",
  servings: 1,
  prepTimeMinutes: 5,
  dietaryLabels: ["vegan", "gluten-free", "dairy-free", "nut-free"],
  ingredients: [
    { name: "Milk",    amount: 250, unit: "ml" },  // same name as pancakes — same unit
    { name: "Berries", amount: 150, unit: "g" },
    { name: "Honey",   amount: 1,   unit: "tbsp" },
  ],
};

const allRecipes: Recipe[] = [pancakes, veganBowl, smoothie];

// -----------------------------------------------------------
// TEST 1 — scaleRecipe
// -----------------------------------------------------------
const scaled = scaleRecipe(pancakes, 2); // halve servings
console.assert(scaled.servings === 2, "T1a: scaled servings should be 2");
console.assert(
  scaled.ingredients[0].amount === 100,
  `T1b: Flour should be 100 g, got ${scaled.ingredients[0].amount}`
);
console.assert(
  scaled.ingredients[1].amount === 150,
  `T1c: Milk should be 150 ml, got ${scaled.ingredients[1].amount}`
);
// original must be unchanged
console.assert(
  pancakes.ingredients[0].amount === 200,
  "T1d: original recipe must not be mutated"
);

// scaleRecipe should throw on bad input
let threw = false;
try { scaleRecipe(pancakes, 0); } catch (e) { threw = e instanceof RangeError; }
console.assert(threw, "T1e: should throw RangeError for targetServings = 0");

// -----------------------------------------------------------
// TEST 2 — filterByDiet
// -----------------------------------------------------------
const veganOnly = filterByDiet(allRecipes, ["vegan"]);
console.assert(
  veganOnly.length === 2,
  `T2a: expected 2 vegan recipes, got ${veganOnly.length}`
);
console.assert(
  veganOnly.every(r => r.dietaryLabels.includes("vegan")),
  "T2b: all results must carry the 'vegan' label"
);

const strictFilter = filterByDiet(allRecipes, ["vegan", "nut-free"]);
console.assert(
  strictFilter.length === 1 && strictFilter[0].id === "r3",
  `T2c: only Berry Smoothie is vegan+nut-free, got ${strictFilter.map(r=>r.id)}`
);

const noFilter = filterByDiet(allRecipes, []);
console.assert(noFilter.length === 3, "T2d: empty labels should return all recipes");

// -----------------------------------------------------------
// TEST 3 — buildShoppingList
// -----------------------------------------------------------
const list = buildShoppingList([pancakes, veganBowl]);
// Flour (g): 200 + 50 = 250
const flour = list.find(e => e.ingredientName.toLowerCase() === "flour");
console.assert(flour !== undefined, "T3a: Flour must appear in shopping list");
console.assert(
  flour!.totalAmount === 250,
  `T3b: Flour total should be 250 g, got ${flour!.totalAmount}`
);
console.assert(
  flour!.sources.includes("Pancakes") && flour!.sources.includes("Vegan Buddha Bowl"),
  "T3c: Flour sources must include both recipe titles"
);
// List must be sorted alphabetically
const names = list.map(e => e.ingredientName);
const sorted = [...names].sort((a, b) => a.localeCompare(b));
console.assert(
  JSON.stringify(names) === JSON.stringify(sorted),
  "T3d: shopping list must be sorted alphabetically"
);

// -----------------------------------------------------------
// TEST 4 — quickRecipes
// -----------------------------------------------------------
const quick = quickRecipes(allRecipes, 15);
console.assert(
  quick.length === 2,
  `T4a: expected 2 recipes <= 15 min, got ${quick.length}`
);
console.assert(
  quick[0].prepTimeMinutes <= quick[1].prepTimeMinutes,
  "T4b: results must be sorted fastest first"
);
// Return type should only contain id, title, prepTimeMinutes
const entry = quick[0];
console.assert(!("ingredients" in entry), "T4c: result must not include 'ingredients'");

let threw2 = false;
try { quickRecipes(allRecipes, -1); } catch (e) { threw2 = e instanceof RangeError; }
console.assert(threw2, "T4d: should throw RangeError for negative maxMinutes");

console.log("All tests passed! ✅");
