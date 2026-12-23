const USDA_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY || "";
const FS_ID = process.env.EXPO_PUBLIC_FATSECRET_CLIENT_ID || "";
const FS_SECRET = process.env.EXPO_PUBLIC_FATSECRET_CLIENT_SECRET || "";

// "export" lets other files in your app use this function.
// This is the ONE function the rest of your app calls to search for food.
// It's the boss: it decides which helper to ask, and in what order.
export async function searchFood(query) {
  // Remove extra spaces from the start and end ("  apple " becomes "apple").
  const cleanQuery = query.trim();

  // If nothing is left (an empty or all-spaces search), don't bother
  // asking anyone. Return an empty list.
  if (!cleanQuery) return [];

  // PLAN A: ask USDA first.
  // "await" means "wait here until USDA answers before moving on".
  const usdaFoods = await searchUSDA(cleanQuery);

  // Did USDA find at least one food? Great, give those back and stop.
  // FatSecret is never asked.
  if (usdaFoods.length > 0) {
    return usdaFoods;
  }

  // PLAN B: USDA found nothing, so ask FatSecret and return whatever it says.
  return await searchFatSecret(cleanQuery);
}

async function searchFatSecret(query) {
  if (!FS_ID || !FS_SECRET) return [];

  try {
    // Step A: get temporary access token
    // FatSecret won't let strangers in. First we show our ID and secret
    // and they give us a "visitor pass" (the access token).
    const tokenResponse = await fetch(
      "https://oauth.fatsecret.com/connect/token", // the door where passes are handed out
      {
        method: "POST", // "POST" means we are sending something to them
        headers: {
          // Mix our ID and secret into one scrambled string (Base64)
          // so FatSecret knows who is asking.
          Authorization: "Basic " + btoa(FS_ID + ":" + FS_SECRET),
          // We're telling them how our message is written.
          "Content-Type": "application/x-www-form-urlencoded",
        },
        // "I'm an app (not a person), and I only want basic stuff."
        body: "grant_type=client_credentials&scope=basic",
      },
    );

    // If they said no (wrong keys, server down), give up: nothing found.
    if (!tokenResponse.ok) return [];

    // Open the reply and read the pass inside.
    const tokenData = await tokenResponse.json();

    // If there's no pass in the reply, give up.
    if (!tokenData.access_token) return [];

    // ---------- STEP B: Ask for foods using the pass ----------
    // Build the web address to ask. encodeURIComponent makes the text safe
    // (e.g. "mac & cheese" becomes "mac%20%26%20cheese").
    const url =
      "https://platform.fatsecret.com/rest/foods/search/v1?search_expression=" +
      encodeURIComponent(query) +
      "&format=json&max_results=10"; // give me JSON, and only 10 foods

    // Knock on the food door and show our visitor pass.
    const response = await fetch(url, {
      headers: {
        Authorization: "Bearer " + tokenData.access_token,
      },
    });
    // If they said no, give up.
    if (!response.ok) return [];

    // Open the reply.
    const data = await response.json();

    // Dig out the food list. "&&" stops us from crashing if parts are missing.
    const rawFoods = data.foods && data.foods.food;

    // FatSecret gives a list if there are many foods, but a single food
    // (NOT in a list) if there's only one. Here we make it ALWAYS a list:
    //  - already a list?  keep it
    //  - single food?     put it in a list
    //  - nothing?         empty list
    const foods = Array.isArray(rawFoods)
      ? rawFoods
      : rawFoods
        ? [rawFoods]
        : [];

    // Turn each FatSecret food into the shape OUR app likes.
    return foods.map((food) => {
      // FatSecret describes nutrition in one sentence, like:
      // "Per 100g - Calories: 52kcal | Fat: 0.17g | Carbs: 13.81g | Protein: 0.26g"
      const desc = food.food_description || "";
      const servingMatch = desc.match(/Per\s+([^-]+)/i);
      const calMatch = desc.match(/Calories:\s*([\d.]+)/i);
      const fatMatch = desc.match(/Fat:\s*([\d.]+)/i);
      const carbMatch = desc.match(/Carbs:\s*([\d.]+)/i);
      const protMatch = desc.match(/Protein:\s*([\d.]+)/i);

      return {
        id: "fs-" + food.food_id,
        name: food.food_name || "Unnamed Food",
        calories: Math.round(Number(calMatch ? calMatch[1] : 0)) + " kcal",
        serving: servingMatch ? servingMatch[1].trim() : "1 serving",
        protein: (protMatch ? protMatch[1] : "0") + "g",
        carbs: (carbMatch ? carbMatch[1] : "0") + "g",
        fats: (fatMatch ? fatMatch[1] : "0") + "g",
        note: "FatSecret DB",
        noteColor: "#00677d",
        source: "FatSecret",
      };
    });
  } catch (error) {
    console.log("Error Searching Food in FatSecret", error);
    return error;
  }
}

// Goes to the USDA food library and asks: "What foods match what I typed?"
async function searchUSDA(query) {
  // No API key (our library card)? Stop and return an empty list.
  if (!USDA_KEY) return [];

  // Build the web address to ask. No visitor pass is needed here:
  // the key goes straight into the address.
  const url =
    "https://api.nal.usda.gov/fdc/v1/foods/search?query=" +
    encodeURIComponent(query);

  // Ask USDA.
  const response = await fetch(url, { headers: { "X-Api-Key": USDA_KEY } });

  // If they said no (bad key, server down), give up: nothing found.
  if (!response.ok) return [];

  // Open the reply.
  const data = await response.json();

  // Take the food list. If it's missing, use an empty list instead.
  const foods = data.foods || [];

  // Turn each USDA food into the shape OUR app likes.
  return foods.map((food) => {
    // Each food has a box of nutrients, each labeled with an ID number.
    const nutrients = food.foodNutrients || [];

    // A mini-helper: "Find the nutrient with this ID number and tell me
    // how much there is. If it isn't in the box, say 0."
    const getValue = (id) => {
      const found = nutrients.find((n) => n.nutrientId === id);
      return found ? found.value : 0;
    };

    return {
      id: "usda-" + food.fdcId, // "usda-" tag so IDs never clash with other databases
      name: food.description || "Unnamed Food", // backup name if missing
      calories: Math.round(getValue(1008)) + " kcal", // 1008 = Energy (calories)
      // Does the food have a serving size? Use it (plus its unit, "g" if missing).
      // Otherwise say "100g".
      serving: food.servingSize
        ? food.servingSize + (food.servingSizeUnit || "g")
        : "100g",
      protein: Number(getValue(1003)).toFixed(1) + "g", // 1003 = Protein, 1 decimal place
      carbs: Number(getValue(1005)).toFixed(1) + "g", // 1005 = Carbohydrates
      fats: Number(getValue(1004)).toFixed(1) + "g", // 1004 = Total fat
      note: "USDA Verified", // little label shown in the UI
      noteColor: "#006875", // color of that label
      source: "USDA", // remember where this food came from
    };
  });
}

// Look up a single food by barcode using FatSecret
export async function findFoodByBarcode(barcode) {
  const cleanBarcode = String(barcode || "").trim();
  if (!cleanBarcode) return null;

  const tokenResponse = await fetch(
    "https://oauth.fatsecret.com/connect/token", // the door where passes are handed out
    {
      method: "POST", // "POST" means we are sending something to them
      headers: {
        // Mix our ID and secret into one scrambled string (Base64)
        // so FatSecret knows who is asking.
        Authorization: "Basic " + btoa(FS_ID + ":" + FS_SECRET),
        // We're telling them how our message is written.
        "Content-Type": "application/x-www-form-urlencoded",
      },
      // "I'm an app (not a person), and I only want basic stuff."
      body: "grant_type=client_credentials&scope=basic",
    },
  );

  // If they said no (wrong keys, server down), give up: nothing found.
  if (!tokenResponse.ok) return [];

  // Step 1: Convert barcode into a FatSecret food_id
  const idUrl =
    "https://platform.fatsecret.com/rest/food/barcode/find-by-id/v1?barcode=" +
    encodeURIComponent(cleanBarcode) +
    "&format=json";

  const idResponse = await fetch(idUrl, {
    headers: { Authorization: "Bearer " + tokenResponse },
  });
  if (!idResponse.ok) return null;

  const idData = await idResponse.json();
  const foodId = idData?.food_id?.value || idData?.food_id;
  if (!foodId) return null;

  // Step 2: Fetch the food details using that food_id
  const foodUrl =
    "https://platform.fatsecret.com/rest/food/v4?food_id=" +
    encodeURIComponent(foodId) +
    "&format=json";

  const foodResponse = await fetch(foodUrl, {
    headers: { Authorization: "Bearer " + tokenResponse },
  });
  if (!foodResponse.ok) return null;

  const foodData = await foodResponse.json();
  const food = foodData?.food;
  if (!food) return null;

  const servingList = food.servings?.serving;
  const firstServing = Array.isArray(servingList)
    ? servingList[0]
    : servingList;

  return {
    id: "fs-" + food.food_id,
    name: food.food_name || "Scanned Food",
    calories: Math.round(Number(firstServing?.calories || 0)) + " kcal",
    serving: firstServing?.serving_description || "1 serving",
    protein: (firstServing?.protein || "0") + "g",
    carbs: (firstServing?.carbohydrate || "0") + "g",
    fats: (firstServing?.fat || "0") + "g",
    note: "FatSecret Barcode",
    noteColor: "#00677d",
    source: "FatSecret",
  };
}
