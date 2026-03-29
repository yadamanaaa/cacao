import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, storesTable } from "@workspace/db";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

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
    res.json(existing);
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
