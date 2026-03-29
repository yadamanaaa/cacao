import { Router, type IRouter } from "express";
import { eq, and, ne } from "drizzle-orm";
import { db, productsTable, brandsTable, reviewsTable, reviewReportsTable, duplicateReportsTable } from "@workspace/db";
import { requireAuth } from "../middleware/auth";
import { requireAdmin } from "../middleware/admin";

const router: IRouter = Router();

router.patch("/admin/products/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const { status } = req.body;
  if (!["pending", "approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be pending, approved, or rejected" });
    return;
  }

  const [product] = await db
    .update(productsTable)
    .set({ status, updatedAt: new Date() })
    .where(eq(productsTable.id, id))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(product);
});

router.patch("/admin/brands/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid brand ID" });
    return;
  }

  const { status } = req.body;
  if (!["pending", "approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be pending, approved, or rejected" });
    return;
  }

  const [brand] = await db
    .update(brandsTable)
    .set({ status, updatedAt: new Date() })
    .where(eq(brandsTable.id, id))
    .returning();

  if (!brand) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  res.json(brand);
});

router.delete("/admin/reviews/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid review ID" });
    return;
  }

  const [review] = await db
    .delete(reviewsTable)
    .where(eq(reviewsTable.id, id))
    .returning();

  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/admin/review-reports", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const reports = await db.select().from(reviewReportsTable);
  res.json(reports);
});

router.patch("/admin/review-reports/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid report ID" });
    return;
  }

  const { status } = req.body;
  if (!["pending", "resolved", "dismissed"].includes(status)) {
    res.status(400).json({ error: "status must be pending, resolved, or dismissed" });
    return;
  }

  const [report] = await db
    .update(reviewReportsTable)
    .set({ status })
    .where(eq(reviewReportsTable.id, id))
    .returning();

  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  res.json(report);
});

router.get("/admin/duplicate-reports", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const reports = await db.select().from(duplicateReportsTable);
  res.json(reports);
});

router.patch("/admin/duplicate-reports/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid report ID" });
    return;
  }

  const { status } = req.body;
  if (!["pending", "resolved", "dismissed"].includes(status)) {
    res.status(400).json({ error: "status must be pending, resolved, or dismissed" });
    return;
  }

  const [report] = await db
    .update(duplicateReportsTable)
    .set({ status })
    .where(eq(duplicateReportsTable.id, id))
    .returning();

  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  res.json(report);
});

router.post("/admin/products/merge", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { keepId, mergeId } = req.body;
  if (typeof keepId !== "number" || typeof mergeId !== "number") {
    res.status(400).json({ error: "keepId and mergeId must be numbers" });
    return;
  }
  if (keepId === mergeId) {
    res.status(400).json({ error: "keepId and mergeId must be different" });
    return;
  }

  const [keep] = await db.select().from(productsTable).where(eq(productsTable.id, keepId));
  const [merge] = await db.select().from(productsTable).where(eq(productsTable.id, mergeId));
  if (!keep || !merge) {
    res.status(404).json({ error: "One or both products not found" });
    return;
  }

  await db.transaction(async (tx) => {
    await tx.update(reviewsTable).set({ productId: keepId }).where(eq(reviewsTable.productId, mergeId));
    await tx.delete(productsTable).where(eq(productsTable.id, mergeId));
  });

  res.json({ message: "Products merged", keptId: keepId, removedId: mergeId });
});

router.post("/admin/brands/merge", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { keepId, mergeId } = req.body;
  if (typeof keepId !== "number" || typeof mergeId !== "number") {
    res.status(400).json({ error: "keepId and mergeId must be numbers" });
    return;
  }
  if (keepId === mergeId) {
    res.status(400).json({ error: "keepId and mergeId must be different" });
    return;
  }

  const [keep] = await db.select().from(brandsTable).where(eq(brandsTable.id, keepId));
  const [merge] = await db.select().from(brandsTable).where(eq(brandsTable.id, mergeId));
  if (!keep || !merge) {
    res.status(404).json({ error: "One or both brands not found" });
    return;
  }

  await db.transaction(async (tx) => {
    await tx.update(productsTable).set({ brandId: keepId }).where(eq(productsTable.brandId, mergeId));
    await tx.delete(brandsTable).where(eq(brandsTable.id, mergeId));
  });

  res.json({ message: "Brands merged", keptId: keepId, removedId: mergeId });
});

router.get("/admin/reports", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const reviewReports = await db.select().from(reviewReportsTable);
  const duplicateReports = await db.select().from(duplicateReportsTable);
  res.json({ reviewReports, duplicateReports });
});

router.get("/admin/products/pending", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.status, "pending"));
  res.json(products);
});

router.get("/admin/brands/pending", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const brands = await db
    .select()
    .from(brandsTable)
    .where(eq(brandsTable.status, "pending"));
  res.json(brands);
});

export default router;
