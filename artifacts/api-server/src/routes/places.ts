import { Router, type IRouter } from "express";

const router: IRouter = Router();

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY || "";

router.get("/places/autocomplete", async (req, res): Promise<void> => {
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

    const data = await response.json() as any;
    const predictions = (data.suggestions || [])
      .filter((s: any) => s.placePrediction)
      .map((s: any) => ({
        placeId: s.placePrediction.placeId,
        name: s.placePrediction.structuredFormat?.mainText?.text || s.placePrediction.text?.text || "",
        address: s.placePrediction.structuredFormat?.secondaryText?.text || "",
      }));

    res.json(predictions);
  } catch (err) {
    console.error("Places autocomplete error:", err);
    res.json([]);
  }
});

router.get("/places/:placeId", async (req, res): Promise<void> => {
  const { placeId } = req.params;

  if (!GOOGLE_PLACES_API_KEY) {
    res.status(503).json({ error: "Google Places API key not configured" });
    return;
  }

  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}`,
      {
        headers: {
          "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
          "X-Goog-FieldMask": "id,displayName,formattedAddress,location",
        },
      }
    );

    if (!response.ok) {
      console.error("Places detail error:", response.status, await response.text());
      res.status(502).json({ error: "Failed to fetch place details" });
      return;
    }

    const data = await response.json() as any;
    res.json({
      placeId: data.id || placeId,
      name: data.displayName?.text || "",
      address: data.formattedAddress || "",
      lat: data.location?.latitude || 0,
      lng: data.location?.longitude || 0,
    });
  } catch (err) {
    console.error("Places detail error:", err);
    res.status(500).json({ error: "Internal error" });
  }
});

export default router;
