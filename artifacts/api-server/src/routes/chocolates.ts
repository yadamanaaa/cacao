import { Router, type IRouter } from "express";
import { eq, ilike, and, gte, lte, inArray, or } from "drizzle-orm";
import { db, chocolatesTable } from "@workspace/db";
import {
  ListChocolatesQueryParams,
  ListChocolatesResponse,
  GetChocolateParams,
  GetChocolateResponse,
  CompareChocolatesBody,
  CompareChocolatesResponse,
  ListCategoriesResponse,
  ListOriginsResponse,
  ListBrandsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/chocolates", async (req, res): Promise<void> => {
  const params = ListChocolatesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];

  if (params.data.q) {
    const search = `%${params.data.q}%`;
    conditions.push(
      or(
        ilike(chocolatesTable.name, search),
        ilike(chocolatesTable.brand, search)
      )
    );
  }
  if (params.data.category) {
    conditions.push(eq(chocolatesTable.category, params.data.category));
  }
  if (params.data.origin) {
    conditions.push(eq(chocolatesTable.origin, params.data.origin));
  }
  if (params.data.brand) {
    conditions.push(eq(chocolatesTable.brand, params.data.brand));
  }
  if (params.data.minCacao !== undefined) {
    conditions.push(gte(chocolatesTable.cacaoPercentage, params.data.minCacao));
  }
  if (params.data.maxCacao !== undefined) {
    conditions.push(lte(chocolatesTable.cacaoPercentage, params.data.maxCacao));
  }
  if (params.data.sweetnessLevel !== undefined) {
    conditions.push(eq(chocolatesTable.sweetnessLevel, params.data.sweetnessLevel));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const chocolates = await db.select().from(chocolatesTable).where(where);
  res.json(ListChocolatesResponse.parse(chocolates));
});

router.get("/chocolates/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetChocolateParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [chocolate] = await db
    .select()
    .from(chocolatesTable)
    .where(eq(chocolatesTable.id, params.data.id));

  if (!chocolate) {
    res.status(404).json({ error: "Chocolate not found" });
    return;
  }

  res.json(GetChocolateResponse.parse(chocolate));
});

router.post("/chocolates/compare", async (req, res): Promise<void> => {
  const parsed = CompareChocolatesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const chocolates = await db
    .select()
    .from(chocolatesTable)
    .where(inArray(chocolatesTable.id, parsed.data.ids));

  res.json(CompareChocolatesResponse.parse(chocolates));
});

router.get("/brands", async (_req, res): Promise<void> => {
  const rows = await db
    .selectDistinct({ brand: chocolatesTable.brand })
    .from(chocolatesTable);
  const brands = rows.map((r) => r.brand);
  res.json(ListBrandsResponse.parse(brands));
});

router.get("/categories", async (_req, res): Promise<void> => {
  const rows = await db
    .selectDistinct({ category: chocolatesTable.category })
    .from(chocolatesTable);
  const categories = rows.map((r) => r.category);
  res.json(ListCategoriesResponse.parse(categories));
});

router.get("/origins", async (_req, res): Promise<void> => {
  const rows = await db
    .selectDistinct({ origin: chocolatesTable.origin })
    .from(chocolatesTable);
  const origins = rows.map((r) => r.origin);
  res.json(ListOriginsResponse.parse(origins));
});

export default router;
