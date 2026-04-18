import { Router, type IRouter } from "express";
import { db, productsTable, reviewsTable, brandsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import OpenAI from "openai";

const router: IRouter = Router();

const MIN_REVIEWS = 3;
const MAX_REVIEWS_FOR_PROMPT = 30;
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

type CacheEntry = { summary: string | null; reviewCount: number; expiresAt: number };
const summaryCache = new Map<number, CacheEntry>();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

function avg(values: (number | null | undefined)[]): number | null {
  const nums = values.filter((v): v is number => typeof v === "number");
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function topItems(arrays: (string[] | null | undefined)[], limit = 5): string[] {
  const counts = new Map<string, number>();
  for (const arr of arrays) {
    if (!Array.isArray(arr)) continue;
    for (const item of arr) {
      if (typeof item !== "string" || !item) continue;
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([k]) => k);
}

router.get("/products/:id/ai-summary", async (req, res): Promise<void> => {
  const productId = parseInt(String(req.params.id), 10);
  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const reviews = await db
    .select({
      rating: reviewsTable.rating,
      sweetness: reviewsTable.sweetness,
      bitterness: reviewsTable.bitterness,
      textures: reviewsTable.textures,
      acidType: reviewsTable.acidType,
      fillings: reviewsTable.fillings,
      pairingDrinks: reviewsTable.pairingDrinks,
      comment: reviewsTable.comment,
    })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, productId))
    .orderBy(desc(reviewsTable.createdAt))
    .limit(MAX_REVIEWS_FOR_PROMPT);

  const reviewCount = reviews.length;

  if (reviewCount < MIN_REVIEWS) {
    res.json({ productId, summary: null, reviewCount });
    return;
  }

  const cached = summaryCache.get(productId);
  if (cached && cached.reviewCount === reviewCount && cached.expiresAt > Date.now()) {
    res.json({ productId, summary: cached.summary, reviewCount });
    return;
  }

  const product = await db
    .select({
      name: productsTable.name,
      brandName: brandsTable.name,
      category: productsTable.category,
      cacaoPercentage: productsTable.cacaoPercentage,
    })
    .from(productsTable)
    .innerJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
    .where(eq(productsTable.id, productId))
    .limit(1);

  if (product.length === 0) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  const p = product[0];

  const avgRating = avg(reviews.map((r) => r.rating));
  const avgSweet = avg(reviews.map((r) => r.sweetness));
  const avgBitter = avg(reviews.map((r) => r.bitterness));
  const topTextures = topItems(reviews.map((r) => r.textures));
  const topFillings = topItems(reviews.map((r) => r.fillings));
  const topAcidTypes = topItems(reviews.map((r) => (r.acidType ? [r.acidType] : [])));
  const topPairings = topItems(reviews.map((r) => r.pairingDrinks));
  const comments = reviews
    .map((r) => r.comment)
    .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
    .slice(0, 15);

  const prompt = `あなたはチョコレート専門のソムリエです。以下の情報をもとに、このチョコレートを食べた人々の感想として「平均的・代表的・多くの人に共通する印象」を、です・ます調の自然な日本語で、1文（80文字以内）で要約してください。誇張せず、レビューに実際に表れる傾向だけを書いてください。前置きや「〜という印象です」のような余計な定型句は不要です。

商品名: ${p.name}
ブランド: ${p.brandName}
カテゴリー: ${p.category ?? "不明"}${p.cacaoPercentage ? `\nカカオ%: ${p.cacaoPercentage}` : ""}

レビュー数: ${reviewCount}件
平均評価（5点満点）: ${avgRating?.toFixed(2) ?? "なし"}
平均甘さ（1=控えめ〜5=しっかり）: ${avgSweet?.toFixed(2) ?? "なし"}
平均苦み（1=控えめ〜5=しっかり）: ${avgBitter?.toFixed(2) ?? "なし"}
よく挙がる食感: ${topTextures.join("、") || "なし"}
よく挙がるフィリング: ${topFillings.join("、") || "なし"}
よく挙がる酸味タイプ: ${topAcidTypes.join("、") || "なし"}
よく合うとされる飲み物: ${topPairings.join("、") || "なし"}

ユーザーコメント抜粋:
${comments.map((c, i) => `${i + 1}. ${c}`).join("\n") || "（コメントなし）"}

出力: 日本語で1文のみ。`;

  let summary: string | null = null;
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
    });
    const text = completion.choices[0]?.message?.content?.trim() ?? "";
    summary = text || null;
  } catch (err) {
    req.log?.error?.({ err }, "AI summary generation failed");
    res.status(503).json({ productId, summary: null, reviewCount });
    return;
  }

  summaryCache.set(productId, {
    summary,
    reviewCount,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  res.json({ productId, summary, reviewCount });
});

export default router;
