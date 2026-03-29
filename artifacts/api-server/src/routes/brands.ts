import { Router, type IRouter } from "express";
import { eq, ilike, and } from "drizzle-orm";
import { db, brandsTable } from "@workspace/db";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/brands", async (req, res): Promise<void> => {
  const q = req.query.q as string | undefined;

  const conditions = [eq(brandsTable.status, "approved")];
  if (q) {
    conditions.push(ilike(brandsTable.name, `%${q}%`));
  }

  const where = and(...conditions);
  const brands = await db.select().from(brandsTable).where(where);
  res.json(brands);
});

router.get("/brands/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid brand ID" });
    return;
  }

  const [brand] = await db.select().from(brandsTable).where(and(eq(brandsTable.id, id), eq(brandsTable.status, "approved")));
  if (!brand) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  res.json(brand);
});

router.post("/brands", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId;
  const { name, nameKana, country, description, logoUrl } = req.body;

  if (!name) {
    res.status(400).json({ error: "name is required" });
    return;
  }

  const [brand] = await db
    .insert(brandsTable)
    .values({
      name,
      nameKana: nameKana ?? null,
      country: country ?? null,
      description: description ?? null,
      logoUrl: logoUrl ?? null,
      status: "pending",
      source: "user",
      createdBy: userId,
    })
    .returning();

  res.status(201).json(brand);
});

export default router;
