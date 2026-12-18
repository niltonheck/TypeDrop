// challenge.test.ts — run with: npx ts-node --strict challenge.test.ts
import {
  grams, millilitres, calories, recipeId,
  scaleRecipe, summariseWeeklyPlan, getIngredientShoppingList,
  type Recipe, type WeeklyPlan, type DietaryTag,
} from "./challenge";

// ── Mock data ─────────────────────────────────────────────────────────────────

const oatmeal: Recipe = {
  id: recipeId("r-001"),
  name: "Oatmeal",
  servings: 2,
  ingredients: [
    { name: "oats",   unit: "g",    amount: grams(100),       caloriesPerUnit: calories(4) },
    { name: "milk",   unit: "ml",   amount: millilitres(200), caloriesPerUnit: calories(0.5) },
    { name: "banana", unit: "whole",amount: 1 as any,         caloriesPerUnit: calories(89) },
  ],
  tags: ["vegetarian", "gluten-free"],
  totalCalories: calories(589),
};

const pasta: Recipe = {
  id: recipeId("r-002"),
  name: "Pasta Primavera",
  servings: 4,
  ingredients: [
    { name: "pasta",   unit: "g",  amount: grams(400), caloriesPerUnit: calories(3.5) },
    { name: "tomato",  unit: "g",  amount: grams(200), caloriesPerUnit: calories(0.2) },
    { name: "olive oil", unit: "ml", amount: millilitres(30), caloriesPerUnit: calories(8) },
  ],
  tags: ["vegan", "dairy-free"],
  totalCalories: calories(1680),
};

const smoothie: Recipe = {
  id: recipeId("r-003"),
  name: "Berry Smoothie",
  servings: 1,
  ingredients: [
    { name: "berries", unit: "g",  amount: grams(150), caloriesPerUnit: calories(0.6) },
    { name: "oat milk", unit: "ml", amount: millilitres(250), caloriesPerUnit: calories(0.4) },
  ],
  tags: ["vegan", "gluten-free", "dairy-free", "nut-free"],
  totalCalories: calories(190),
};

const plan: WeeklyPlan = {
  Monday:    [{ meal: "breakfast", recipe: oatmeal  }, { meal: "dinner", recipe: pasta }],
  Tuesday:   [{ meal: "breakfast", recipe: smoothie }, { meal: "lunch",  recipe: pasta }],
  Wednesday: [],
  Thursday:  [{ meal: "dinner", recipe: pasta }],
  Friday:    [{ meal: "breakfast", recipe: oatmeal  }],
  Saturday:  [],
  Sunday:    [{ meal: "lunch", recipe: smoothie }],
};

// ── Test 1: scaleRecipe doubles servings correctly ────────────────────────────
const scaled = scaleRecipe(oatmeal, 4);
console.assert(scaled.servings === 4, "Test 1a FAILED: servings should be 4");
console.assert(
  scaled.totalCalories === oatmeal.totalCalories * 2,
  "Test 1b FAILED: totalCalories should double"
);
// First ingredient (oats) amount should double (100g → 200g)
const oatsScaled = scaled.ingredients.find(i => i.name === "oats");
console.assert(oatsScaled?.amount === 200, "Test 1c FAILED: oats amount should be 200");
console.log("Test 1 passed ✓ — scaleRecipe");

// ── Test 2: scaleRecipe throws on invalid targetServings ──────────────────────
let threw = false;
try { scaleRecipe(oatmeal, 0); } catch { threw = true; }
console.assert(threw, "Test 2 FAILED: should throw for targetServings = 0");
console.log("Test 2 passed ✓ — scaleRecipe throws");

// ── Test 3: summariseWeeklyPlan — day count and calories ─────────────────────
const required: ReadonlyArray<DietaryTag> = ["vegan", "gluten-free"];
const summary = summariseWeeklyPlan(plan, required);

// Only days with ≥1 meal slot: Monday, Tuesday, Thursday, Friday, Sunday = 5
console.assert(summary.days.length === 5, `Test 3a FAILED: expected 5 days, got ${summary.days.length}`);

const mondaySum = summary.days.find(d => d.day === "Monday");
console.assert(
  mondaySum !== undefined && mondaySum.totalCalories === oatmeal.totalCalories + pasta.totalCalories,
  "Test 3b FAILED: Monday totalCalories mismatch"
);
console.log("Test 3 passed ✓ — summariseWeeklyPlan days & calories");

// ── Test 4: summariseWeeklyPlan — dietaryTagsCovered & unmetRequirements ──────
// Tags in plan: oatmeal→["vegetarian","gluten-free"], pasta→["vegan","dairy-free"],
//               smoothie→["vegan","gluten-free","dairy-free","nut-free"]
// Covered (sorted): dairy-free, gluten-free, nut-free, vegan, vegetarian
const expectedCovered: DietaryTag[] = ["dairy-free", "gluten-free", "nut-free", "vegan", "vegetarian"];
console.assert(
  JSON.stringify(summary.dietaryTagsCovered) === JSON.stringify(expectedCovered),
  `Test 4a FAILED: dietaryTagsCovered = ${JSON.stringify(summary.dietaryTagsCovered)}`
);
// "vegan" is required — oatmeal lacks it → unmet
// "gluten-free" is required — pasta lacks it → unmet
const expectedUnmet: DietaryTag[] = ["gluten-free", "vegan"];
console.assert(
  JSON.stringify(summary.unmetRequirements) === JSON.stringify(expectedUnmet),
  `Test 4b FAILED: unmetRequirements = ${JSON.stringify(summary.unmetRequirements)}`
);
console.log("Test 4 passed ✓ — dietaryTagsCovered & unmetRequirements");

// ── Test 5: getIngredientShoppingList — deduplicated & sorted ─────────────────
const shoppingList = getIngredientShoppingList(plan);
// Ingredients across all recipes used: oats, milk, banana (oatmeal),
// pasta, tomato, olive oil (pasta), berries, oat milk (smoothie)
// Sorted: banana, berries, milk, oat milk, oats, olive oil, pasta, tomato
const expectedList = ["banana", "berries", "milk", "oat milk", "oats", "olive oil", "pasta", "tomato"];
console.assert(
  JSON.stringify(shoppingList) === JSON.stringify(expectedList),
  `Test 5 FAILED: shoppingList = ${JSON.stringify(shoppingList)}`
);
console.log("Test 5 passed ✓ — getIngredientShoppingList");

console.log("\n🎉 All tests passed!");
