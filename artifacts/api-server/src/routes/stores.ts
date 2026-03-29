import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, storesTable } from "@workspace/db";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY || "";

router.get("/stores/search", async (req, res): Promise<void> => {
  const input = req.query.input as string;
  if (!input) {
    res.status(400).json({ error: "input parameter required" });
    return;
  }

  if (!GOOGLE_PLACES_API_KEY) {
    res.json([]);
    return;
  }

  try {
    const response = await fetch(
      "https://places.googleapis.com/v1/places:autocomplete",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
        },
        body: JSON.stringify({
          input,
          languageCode: "ja",
          regionCode: "JP",
          includedPrimaryTypes: ["store", "food", "establishment"],
        }),
      }
    );

    if (!response.ok) {
      console.error("Places API error:", response.status, await response.text());
      res.json([]);
      return;
    }

    interface PlaceSuggestion {
      placePrediction?: {
        placeId: string;
        structuredFormat?: { mainText?: { text?: string }; secondaryText?: { text?: string } };
        text?: { text?: string };
      };
    }
    interface PlacesResponse {
      suggestions?: PlaceSuggestion[];
    }
    const data = await response.json() as PlacesResponse;
    const suggestions = data.suggestions || [];
    const predictions = suggestions
      .filter((s): s is PlaceSuggestion & { placePrediction: NonNullable<PlaceSuggestion["placePrediction"]> } => !!s.placePrediction)
      .map((s) => ({
        placeId: s.placePrediction.placeId,
        name: s.placePrediction.structuredFormat?.mainText?.text || s.placePrediction.text?.text || "",
        address: s.placePrediction.structuredFormat?.secondaryText?.text || "",
      }));

    res.json(predictions);
  } catch (err) {
    console.error("Store search error:", err);
    res.json([]);
  }
});

router.get("/stores/:placeId", async (req, res): Promise<void> => {
  const { placeId } = req.params;

  const [store] = await db
    .select()
    .from(storesTable)
    .where(eq(storesTable.placeId, placeId));

  if (!store) {
    res.status(404).json({ error: "Store not found" });
    return;
  }

  res.json(store);
});

router.post("/stores", requireAuth, async (req, res): Promise<void> => {
  const { placeId, name, address, lat, lng } = req.body;

  if (!placeId || !name) {
    res.status(400).json({ error: "placeId and name are required" });
    return;
  }

  const [existing] = await db
    .select()
    .from(storesTable)
    .where(eq(storesTable.placeId, placeId));

  if (existing) {
    const [updated] = await db
      .update(storesTable)
      .set({
        name,
        address: address ?? existing.address,
        lat: lat ?? existing.lat,
        lng: lng ?? existing.lng,
      })
      .where(eq(storesTable.placeId, placeId))
      .returning();
    res.json(updated);
    return;
  }

  const [store] = await db
    .insert(storesTable)
    .values({
      placeId,
      name,
      address: address ?? null,
      lat: lat ?? null,
      lng: lng ?? null,
    })
    .returning();

  res.status(201).json(store);
});

export default router;
