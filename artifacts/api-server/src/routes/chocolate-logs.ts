import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, chocolateLogsTable, chocolatesTable } from "@workspace/db";
import {
  ListChocolateLogsQueryParams,
  ListChocolateLogsResponse,
  CreateChocolateLogBody,
  DeleteChocolateLogParams,
  UpdateChocolateLogParams,
  UpdateChocolateLogBody,
  UpdateChocolateLogResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/chocolate-logs", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId;
  const params = ListChocolateLogsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [eq(chocolateLogsTable.userId, userId)];
  if (params.data.type) {
    conditions.push(eq(chocolateLogsTable.type, params.data.type));
  }

  const logs = await db
    .select({
      id: chocolateLogsTable.id,
      chocolateId: chocolateLogsTable.chocolateId,
      type: chocolateLogsTable.type,
      rating: chocolateLogsTable.rating,
      note: chocolateLogsTable.note,
      purchasePlace: chocolateLogsTable.purchasePlace,
      shopName: chocolateLogsTable.shopName,
      shopPlaceId: chocolateLogsTable.shopPlaceId,
      shopLat: chocolateLogsTable.shopLat,
      shopLng: chocolateLogsTable.shopLng,
      createdAt: chocolateLogsTable.createdAt,
      chocolate: {
        id: chocolatesTable.id,
        name: chocolatesTable.name,
        brand: chocolatesTable.brand,
        category: chocolatesTable.category,
        origin: chocolatesTable.origin,
        cacaoPercentage: chocolatesTable.cacaoPercentage,
        flavorProfile: chocolatesTable.flavorProfile,
        description: chocolatesTable.description,
        brandStory: chocolatesTable.brandStory,
        imageUrl: chocolatesTable.imageUrl,
        price: chocolatesTable.price,
        moodTags: chocolatesTable.moodTags,
        sceneTags: chocolatesTable.sceneTags,
        pairingTags: chocolatesTable.pairingTags,
        shape: chocolatesTable.shape,
        ingredients: chocolatesTable.ingredients,
        salesChannel: chocolatesTable.salesChannel,
        method: chocolatesTable.method,
        certifications: chocolatesTable.certifications,
        sweetnessLevel: chocolatesTable.sweetnessLevel,
        bitternessLevel: chocolatesTable.bitternessLevel,
      },
    })
    .from(chocolateLogsTable)
    .innerJoin(chocolatesTable, eq(chocolateLogsTable.chocolateId, chocolatesTable.id))
    .where(and(...conditions))
    .orderBy(chocolateLogsTable.createdAt);

  res.json(ListChocolateLogsResponse.parse(logs));
});

router.post("/chocolate-logs", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId;
  const parsed = CreateChocolateLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [chocolate] = await db
    .select()
    .from(chocolatesTable)
    .where(eq(chocolatesTable.id, parsed.data.chocolateId));

  if (!chocolate) {
    res.status(404).json({ error: "Chocolate not found" });
    return;
  }

  const [log] = await db
    .insert(chocolateLogsTable)
    .values({ ...parsed.data, userId })
    .returning();

  res.status(201).json({
    ...log,
    chocolate,
  });
});

router.patch("/chocolate-logs/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateChocolateLogParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateChocolateLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [log] = await db
    .update(chocolateLogsTable)
    .set(parsed.data)
    .where(and(eq(chocolateLogsTable.id, params.data.id), eq(chocolateLogsTable.userId, userId)))
    .returning();

  if (!log) {
    res.status(404).json({ error: "Log not found" });
    return;
  }

  const [chocolate] = await db
    .select()
    .from(chocolatesTable)
    .where(eq(chocolatesTable.id, log.chocolateId));

  res.json(UpdateChocolateLogResponse.parse({ ...log, chocolate }));
});

router.delete("/chocolate-logs/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteChocolateLogParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [log] = await db
    .delete(chocolateLogsTable)
    .where(and(eq(chocolateLogsTable.id, params.data.id), eq(chocolateLogsTable.userId, userId)))
    .returning();

  if (!log) {
    res.status(404).json({ error: "Log not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
