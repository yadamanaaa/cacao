import { Router, type IRouter } from "express";
import { db, chocolateReviewsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateChocolateReviewBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/chocolates/:id/reviews", async (req, res): Promise<void> => {
  const chocolateId = parseInt(req.params.id, 10);
  if (isNaN(chocolateId)) {
    res.status(400).json({ error: "Invalid chocolate ID" });
    return;
  }

  const reviews = await db
    .select()
    .from(chocolateReviewsTable)
    .where(eq(chocolateReviewsTable.chocolateId, chocolateId))
    .orderBy(chocolateReviewsTable.createdAt);

  res.json(reviews);
});

router.post("/chocolates/:id/reviews", async (req, res): Promise<void> => {
  const chocolateId = parseInt(req.params.id, 10);
  if (isNaN(chocolateId)) {
    res.status(400).json({ error: "Invalid chocolate ID" });
    return;
  }

  const parsed = CreateChocolateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [review] = await db
    .insert(chocolateReviewsTable)
    .values({
      chocolateId,
      ...parsed.data,
    })
    .returning();

  res.status(201).json(review);
});

export default router;
