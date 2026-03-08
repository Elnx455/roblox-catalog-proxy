// server.js
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

let cachedAccessories = [];
let lastCache = 0;
const CACHE_TIME = 5 * 60 * 1000; // 5 minutes

app.get("/get-accessories", async (req, res) => {
  try {
    const now = Date.now();

    // Use cache if valid
    if (now - lastCache < CACHE_TIME && cachedAccessories.length > 0) {
      return res.json(cachedAccessories);
    }

    // Fetch from Roblox catalog
    const response = await fetch(
      "https://catalog.roblox.com/v1/search/items?category=Accessory&limit=100",
      { headers: { "User-Agent": "RobloxProxy/1.0" } } // Important!
    );

    const text = await response.text();

    // Try parsing JSON; if fail, return empty
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("Catalog response is not valid JSON:");
      console.log(text);
      return res.json([]);
    }

    cachedAccessories = (data.data || []).map(item => ({
      Name: item.name || "Unknown",
      Creator: item.creator?.name || "Unknown",
      Description: item.description || "No description",
      Value: item.price || 0,
      AssetId: item.assetId
    }));

    lastCache = now;
    res.json(cachedAccessories);
  } catch (err) {
    console.error("Failed to fetch catalog:", err);
    res.json([]);
  }
});

app.listen(PORT, () => {
  console.log(`Roblox Catalog Proxy running on port ${PORT}`);
  console.log(`Use /get-accessories endpoint`);
});
