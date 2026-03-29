import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, reviewReportsTable, duplicateReportsTable, reviewsTable, productsTable, brandsTable } from "@workspace/db";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.post("/review-reports", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId;
  const { reviewId, reason } = req.body;

  if (!reviewId || typeof reviewId !== "number") {
    res.status(400).json({ error: "reviewId (number) is required" });
    return;
  }
  if (!reason || typeof reason !== "string") {
    res.status(400).json({ error: "reason (string) is required" });
    return;
  }

  const [review] = await db.select({ id: reviewsTable.id }).from(reviewsTable).where(eq(reviewsTable.id, reviewId));
  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  const [report] = await db
    .insert(reviewReportsTable)
    .values({
      reviewId,
      userId,
      reason,
    })
    .returning();

  res.status(201).json(report);
});

router.post("/duplicate-reports", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId;
  const { entityType, sourceId, duplicateId } = req.body;

  if (!entityType || typeof entityType !== "string") {
    res.status(400).json({ error: "entityType is required" });
    return;
  }
  if (typeof sourceId !== "number" || typeof duplicateId !== "number") {
    res.status(400).json({ error: "sourceId and duplicateId must be numbers" });
    return;
  }
  if (!["product", "brand"].includes(entityType)) {
    res.status(400).json({ error: "entityType must be product or brand" });
    return;
  }
  if (sourceId === duplicateId) {
    res.status(400).json({ error: "sourceId and duplicateId must be different" });
    return;
  }

  const table = entityType === "product" ? productsTable : brandsTable;
  const [source] = await db.select({ id: table.id }).from(table).where(eq(table.id, sourceId));
  const [duplicate] = await db.select({ id: table.id }).from(table).where(eq(table.id, duplicateId));
  if (!source || !duplicate) {
    res.status(404).json({ error: "One or both entities not found" });
    return;
  }

  const [report] = await db
    .insert(duplicateReportsTable)
    .values({
      entityType,
      sourceId,
      duplicateId,
      userId,
    })
    .returning();

  res.status(201).json(report);
});

export default router;
