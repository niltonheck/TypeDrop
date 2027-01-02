// challenge.test.ts
import {
  ingredientName,
  recipeName,
  servingCount,
  scaleRecipe,
  buildShoppingList,
  type Recipe,
  type ShoppingListEntry,
} from "./challenge";

// ----------------------------------------------------------
// Mock data
// ----------------------------------------------------------

const pancakes: Recipe = {
  name: recipeName("Pancakes"),
  servings: servingCount(4),
  ingredients: [
    { name: ingredientName("flour"),  quantity: 200, unit: "g"   },
    { name: ingredientName("milk"),   quantity: 300, unit: "ml"  },
    { name: ingredientName("egg"),    quantity: 2,   unit: "piece" },
    { name: ingredientName("butter"), quantity: 2,   unit: "tbsp" },
  ],
};

const smoothie: Recipe = {
  name: recipeName("Banana Smoothie"),
  servings: servingCount(2),
  ingredients: [
    { name: ingredientName("milk"),   quantity: 400, unit: "ml"  },
    { name: ingredientName("banana"), quantity: 2,   unit: "piece" },
    { name: ingredientName("honey"),  quantity: 1,   unit: "tbsp" },
  ],
};

// A recipe that uses "flour" in "cup" — incompatible with pancakes' "g"
const waffles: Recipe = {
  name: recipeName("Waffles"),
  servings: servingCount(2),
  ingredients: [
    { name: ingredientName("flour"),  quantity: 1,   unit: "cup" },
    { name: ingredientName("egg"),    quantity: 2,   unit: "piece" },
    { name: ingredientName("butter"), quantity: 3,   unit: "tbsp" },
  ],
};

// ----------------------------------------------------------
// Test 1: scaleRecipe doubles quantities correctly
// ----------------------------------------------------------
const scaled = scaleRecipe(pancakes, servingCount(8));

console.assert(
  scaled.servings === 8,
  `FAIL Test 1a: expected servings=8, got ${scaled.servings}`
);
console.assert(
  scaled.ingredients[0].quantity === 400,
  `FAIL Test 1b: expected flour=400g, got ${scaled.ingredients[0].quantity}`
);
console.assert(
  scaled.ingredients[2].quantity === 4,
  `FAIL Test 1c: expected egg=4 pieces, got ${scaled.ingredients[2].quantity}`
);
console.log("Test 1 (scaleRecipe doubles): checks run");

// ----------------------------------------------------------
// Test 2: scaleRecipe halves quantities correctly
// ----------------------------------------------------------
const halved = scaleRecipe(pancakes, servingCount(2));

console.assert(
  halved.ingredients[1].quantity === 150,
  `FAIL Test 2: expected milk=150ml, got ${halved.ingredients[1].quantity}`
);
console.log("Test 2 (scaleRecipe halves): checks run");

// ----------------------------------------------------------
// Test 3: scaleRecipe does not mutate the original
// ----------------------------------------------------------
console.assert(
  pancakes.ingredients[0].quantity === 200,
  `FAIL Test 3: original recipe was mutated`
);
console.log("Test 3 (immutability): checks run");

// ----------------------------------------------------------
// Test 4: buildShoppingList merges compatible units
// ----------------------------------------------------------
const list: ShoppingListEntry[] = buildShoppingList([pancakes, smoothie]);

const milkEntry = list.find((e) => e.name === "milk" && e.unit === "ml");
console.assert(
  milkEntry !== undefined && milkEntry.quantity === 700,
  `FAIL Test 4a: expected milk(ml)=700, got ${milkEntry?.quantity}`
);
console.assert(
  milkEntry !== undefined && milkEntry.incompatibleUnits === false,
  `FAIL Test 4b: milk should NOT be flagged incompatible`
);
console.log("Test 4 (merge compatible): checks run");

// ----------------------------------------------------------
// Test 5: buildShoppingList flags incompatible units
// ----------------------------------------------------------
const listWithConflict = buildShoppingList([pancakes, waffles]);

const flourG   = listWithConflict.find((e) => e.name === "flour" && e.unit === "g");
const flourCup = listWithConflict.find((e) => e.name === "flour" && e.unit === "cup");

console.assert(
  flourG !== undefined && flourG.incompatibleUnits === true,
  `FAIL Test 5a: flour(g) should be flagged incompatible`
);
console.assert(
  flourCup !== undefined && flourCup.incompatibleUnits === true,
  `FAIL Test 5b: flour(cup) should be flagged incompatible`
);

// butter is compatible (both tbsp) — should NOT be flagged
const butterEntry = listWithConflict.find((e) => e.name === "butter" && e.unit === "tbsp");
console.assert(
  butterEntry !== undefined && butterEntry.quantity === 5 && butterEntry.incompatibleUnits === false,
  `FAIL Test 5c: butter(tbsp) should sum to 5 and not be flagged, got qty=${butterEntry?.quantity} flag=${butterEntry?.incompatibleUnits}`
);
console.log("Test 5 (incompatible units): checks run");

console.log("\n✅ All test assertions executed — fix any FAILs above.");
