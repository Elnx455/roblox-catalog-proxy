const express = require("express");
const fetch = require("node-fetch");

const app = express();
const PORT = process.env.PORT || 3000;

let cachedAccessories = [];
let lastCache = 0;
const CACHE_TIME = 5 * 60 * 1000; // 5 minutes

app.get("/get-accessories", async (req, res) => {
  try {
    const now = Date.now();
    if (now - lastCache > CACHE_TIME || cachedAccessories.length === 0) {
      const response = await fetch(
        "https://catalog.roblox.com/v1/search/items?category=Accessory&limit=100"
      );
      const data = await response.json();

      cachedAccessories = (data.data || []).map(item => ({
        Name: item.name || "Unknown",
        Creator: item.creator?.name || "Unknown",
        Description: item.description || "No description",
        Value: item.price || 0,
        AssetId: item.assetId
      }));

      lastCache = now;
    }

    res.json(cachedAccessories);
  } catch (err) {
    console.error("Failed to fetch catalog:", err);
    res.json([]);
  }
});

app.listen(PORT, () => console.log(`Proxy server running on port ${PORT}`));
