const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS so Roblox can call it
app.use(cors());

// Cache variables
let cachedAccessories = [];
let lastCache = 0;
const CACHE_TIME = 5 * 60 * 1000; // 5 minutes

// Fetch accessories from Roblox catalog
async function fetchAccessories() {
  try {
    const response = await fetch(
      "https://catalog.roblox.com/v1/search/items?category=Accessory&limit=100"
    );
    const data = await response.json();

    return (data.data || []).map(item => ({
      Name: item.name || "Unknown",
      Creator: item.creator?.name || "Unknown",
      Description: item.description || "No description",
      Value: item.price || 0,
      AssetId: item.assetId
    }));
  } catch (err) {
    console.error("Failed to fetch catalog:", err);
    return [];
  }
}

// Endpoint for Roblox server
app.get("/get-accessories", async (req, res) => {
  const now = Date.now();

  if (!cachedAccessories.length || now - lastCache > CACHE_TIME) {
    cachedAccessories = await fetchAccessories();
    lastCache = now;
  }

  res.json(cachedAccessories);
});

// Root route for testing
app.get("/", (req, res) => {
  res.send("Roblox Catalog Proxy is running. Use /get-accessories endpoint.");
});

// Start server
app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
