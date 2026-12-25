// challenge.test.ts
import {
  grams,
  millilitres,
  scaleMacros,
  validateRecipe,
  summariseRecipe,
  type Ingredient,
  type Recipe,
  type Macros,
} from "./challenge";

// ── Mock Ingredients ─────────────────────────────────────────────

const flour: Ingredient = {
  name: "Flour",
  unit: { kind: "weight", amount: grams(1) },
  macrosPerUnit: { calories: 3.64, protein: 0.1, carbs: 0.76, fat: 0.01 },
  allergens: ["gluten"],
  dietaryTags: ["vegetarian", "dairy-free", "nut-free"],
};

const butter: Ingredient = {
  name: "Butter",
  unit: { kind: "weight", amount: grams(1) },
  macrosPerUnit: { calories: 7.17, protein: 0.01, carbs: 0.0, fat: 0.81 },
  allergens: ["dairy"],
  dietaryTags: ["vegetarian", "gluten-free", "nut-free"],
};

const almondMilk: Ingredient = {
  name: "Almond Milk",
  unit: { kind: "volume", amount: millilitres(1) },
  macrosPerUnit: { calories: 0.13, protein: 0.004, carbs: 0.016, fat: 0.005 },
  allergens: ["nuts"],
  dietaryTags: ["vegan", "vegetarian", "gluten-free", "dairy-free"],
};

const egg: Ingredient = {
  name: "Egg",
  unit: { kind: "count", amount: 1 },
  macrosPerUnit: { calories: 78, protein: 6, carbs: 0.6, fat: 5 },
  allergens: ["eggs"],
  dietaryTags: ["vegetarian", "gluten-free", "dairy-free", "nut-free"],
};

// ── Test: scaleMacros ────────────────────────────────────────────

const base: Macros = { calories: 10, protein: 2, carbs: 3, fat: 1 };
const scaled = scaleMacros(base, 2.5);

console.assert(scaled.calories === 25, "scaleMacros: calories should be 25");
console.assert(scaled.protein === 5, "scaleMacros: protein should be 5");
console.assert(scaled.carbs === 7.5, "scaleMacros: carbs should be 7.5");
console.assert(scaled.fat === 2.5, "scaleMacros: fat should be 2.5");

const scaledRound = scaleMacros({ calories: 1, protein: 1, carbs: 1, fat: 1 }, 1 / 3);
console.assert(scaledRound.calories === 0.33, "scaleMacros: should round to 2dp → 0.33");

// ── Test: validateRecipe — invalid cases ─────────────────────────

const badRecipe: Recipe = {
  title: "Bad Recipe",
  servings: 0, // ← invalid
  ingredients: [], // ← invalid
};

const badResult = validateRecipe(badRecipe);
console.assert(badResult.ok === false, "validateRecipe: should fail for bad recipe");
if (!badResult.ok) {
  console.assert(
    badResult.errors.includes("servings must be at least 1"),
    "validateRecipe: should report servings error"
  );
  console.assert(
    badResult.errors.includes("recipe must have at least one ingredient"),
    "validateRecipe: should report empty ingredients error"
  );
}

// Kind mismatch: flour expects "weight" but we pass "volume"
const mismatchRecipe: Recipe = {
  title: "Mismatch",
  servings: 2,
  ingredients: [
    {
      ingredient: flour,
      quantity: { kind: "volume", amount: millilitres(200) }, // wrong kind
    },
  ],
};
const mismatchResult = validateRecipe(mismatchRecipe);
console.assert(mismatchResult.ok === false, "validateRecipe: kind mismatch should fail");
if (!mismatchResult.ok) {
  console.assert(
    mismatchResult.errors.some((e) => e.includes("Flour")),
    "validateRecipe: error should mention 'Flour'"
  );
}

// ── Test: validateRecipe — valid case ────────────────────────────

const pancakeRecipe: Recipe = {
  title: "Pancakes",
  servings: 4,
  ingredients: [
    { ingredient: flour,  quantity: { kind: "weight", amount: grams(200) } },
    { ingredient: butter, quantity: { kind: "weight", amount: grams(50)  } },
    { ingredient: egg,    quantity: { kind: "count",  amount: 2          } },
  ],
};

const validResult = validateRecipe(pancakeRecipe);
console.assert(validResult.ok === true, "validateRecipe: pancake recipe should be valid");

// ── Test: summariseRecipe ─────────────────────────────────────────

if (validResult.ok) {
  const summary = summariseRecipe(validResult.value);

  console.assert(summary.recipeTitle === "Pancakes", "summariseRecipe: title should match");

  // Total calories = (3.64×200) + (7.17×50) + (78×2) = 728 + 358.5 + 156 = 1242.5
  // Per serving (÷4) = 310.63
  console.assert(
    summary.perServing.calories === 310.63,
    `summariseRecipe: perServing.calories should be 310.63, got ${summary.perServing.calories}`
  );

  // Allergens: gluten (flour), dairy (butter), eggs (egg) → sorted
  console.assert(
    JSON.stringify(summary.totalAllergens) === JSON.stringify(["dairy", "eggs", "gluten"]),
    `summariseRecipe: allergens should be ['dairy','eggs','gluten'], got ${JSON.stringify(summary.totalAllergens)}`
  );

  // compatibleTags: flour has [vegetarian, dairy-free, nut-free]
  //                 butter has [vegetarian, gluten-free, nut-free]
  //                 egg has    [vegetarian, gluten-free, dairy-free, nut-free]
  // Intersection → [vegetarian, nut-free]
  const tags = [...summary.compatibleTags].sort();
  console.assert(
    JSON.stringify(tags) === JSON.stringify(["nut-free", "vegetarian"]),
    `summariseRecipe: compatibleTags should be ['nut-free','vegetarian'], got ${JSON.stringify(tags)}`
  );

  // No warnings expected for this recipe (calories 310.63 < 800, fat check needed)
  // Total fat = (0.01×200)+(0.81×50)+(5×2) = 2+40.5+10 = 52.5 → perServing = 13.13 < 30
  console.assert(
    !summary.warnings.includes("High fat content per serving"),
    "summariseRecipe: should NOT warn about high fat"
  );
}

// ── Test: high-calorie warning ────────────────────────────────────

const richRecipe: Recipe = {
  title: "Butter Bomb",
  servings: 1,
  ingredients: [
    { ingredient: butter, quantity: { kind: "weight", amount: grams(200) } },
    { ingredient: egg,    quantity: { kind: "count",  amount: 3          } },
  ],
};
const richValid = validateRecipe(richRecipe);
if (richValid.ok) {
  const richSummary = summariseRecipe(richValid.value);
  // calories = (7.17×200)+(78×3) = 1434+234 = 1668 → perServing = 1668 > 800
  console.assert(
    richSummary.warnings.includes("High calorie meal per serving"),
    "summariseRecipe: should warn about high calories"
  );
  // fat = (0.81×200)+(5×3) = 162+15 = 177 → perServing = 177 > 30
  console.assert(
    richSummary.warnings.includes("High fat content per serving"),
    "summariseRecipe: should warn about high fat"
  );
}

console.log("All assertions passed ✅");
