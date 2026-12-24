import Storage from "expo-sqlite/kv-store";
import { getDatabase } from "../database/db";

const CART_KEY = "nibble_food_cart";
// Read the cart saved on the phone
export async function getCartItems() {
  const savedText = await Storage.getItem(CART_KEY);
  if (!savedText) return [];
  return JSON.parse(savedText);
}
// Add one food to the cart and save the cart right away
export async function addFoodToCart(food, mealType) {
  const currentCart = await getCartItems();

  const newEntry = {
    cartId: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 6),
    foodId: food.id || food.name, // Matches food_logs.food_id
    name: food.name,
    calories: Number(String(food.calories).replace(/[^\d.]/g, "")) || 0,
    protein: Number(String(food.protein).replace(/[^\d.]/g, "")) || 0,
    carbs: Number(String(food.carbs).replace(/[^\d.]/g, "")) || 0,
    fat: Number(String(food.fat).replace(/[^\d.]/g, "")) || 0,
    serving: food.serving || "1 serving",
    mealType: mealType || "Lunch",
    servingsConsumed: 1,
  };

  const updatedCart = [...currentCart, newEntry];
  await Storage.setItem(CART_KEY, JSON.stringify(updatedCart));
  return updatedCart;
}
// Clear the cart after saving to SQLite
export async function clearCartItems() {
  await Storage.removeItem(CART_KEY);
}
// Insert every item in the cart into foods (for foreign key) and food_logs
export async function saveCartToFoodLogs() {
  const cartItems = await getCartItems();
  if (cartItems.length === 0) return 0;

  const db = await getDatabase();
  const now = new Date();
  const loggedDate = now.toISOString().slice(0, 10);
  const loggedAt = now.toISOString();

  await db.withTransactionAsync(async () => {
    for (const item of cartItems) {
      // Make sure the food exists in foods first so food_id never fails
      await db.runAsync(
        `INSERT OR IGNORE INTO foods (id, name, calories, protein, carbs, fat, serving_size)
         VALUES (?, ?, ?, ?, ?, ?, ?);`,
        [
          item.foodId,
          item.name,
          item.calories,
          item.protein,
          item.carbs,
          item.fat,
          item.serving,
        ],
      );

      // Save the log row into food_logs
      await db.runAsync(
        `INSERT INTO food_logs (id, food_id, meal_type, servings_consumed, logged_date, logged_at)
         VALUES (?, ?, ?, ?, ?, ?);`,
        [
          item.cartId,
          item.foodId,
          item.mealType,
          item.servingsConsumed,
          loggedDate,
          loggedAt,
        ],
      );
    }
  });

  await clearCartItems();
  return cartItems.length;
}

export async function removeFoodFromCart(cartId) {
  const currentCart = await getCartItems();
  const updatedCart = currentCart.filter((item) => item.cartId !== cartId);
  await Storage.setItem(CART_KEY, JSON.stringify(updatedCart));
  return updatedCart;
}
