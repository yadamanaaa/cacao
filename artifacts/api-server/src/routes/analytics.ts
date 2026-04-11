import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db } from "@workspace/db";
import { requireAuth } from "../middleware/auth";
import { requireAdmin } from "../middleware/admin";

const router: IRouter = Router();

router.get("/admin/analytics/user-profiles", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const rows = await db.execute(sql`
    SELECT
      u.id AS user_id,
      u.nickname,
      u.age_group,
      u.gender,
      u.choco_frequency,
      u.choco_scenes,
      u.flavor_preferences,
      u.avg_purchase_price,
      u.favorite_brands,
      u.created_at AS registered_at,
      COALESCE(r.review_count, 0) AS review_count,
      r.avg_rating,
      r.avg_sweetness,
      r.avg_bitterness,
      r.most_reviewed_category,
      r.top_textures,
      r.top_acid_types,
      r.top_fillings,
      r.top_pairing_drinks,
      COALESCE(w.wishlist_count, 0) AS wishlist_count,
      w.wishlist_categories,
      w.wishlist_brands,
      r.reviewed_brands,
      r.reviewed_categories,
      r.top_mood_tags,
      r.top_scene_tags,
      r.top_pairing_tags,
      r.avg_cacao_pct,
      r.price_range_reviewed
    FROM users u
    LEFT JOIN LATERAL (
      SELECT
        COUNT(*)::int AS review_count,
        ROUND(AVG(rv.rating)::numeric, 2) AS avg_rating,
        ROUND(AVG(rv.sweetness)::numeric, 2) AS avg_sweetness,
        ROUND(AVG(rv.bitterness)::numeric, 2) AS avg_bitterness,
        (SELECT p2.category FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id WHERE rv2.user_id = u.id GROUP BY p2.category ORDER BY COUNT(*) DESC LIMIT 1) AS most_reviewed_category,
        (SELECT array_agg(DISTINCT t) FROM reviews rv2, unnest(rv2.textures) t WHERE rv2.user_id = u.id) AS top_textures,
        (SELECT array_agg(DISTINCT rv2.acid_type) FROM reviews rv2 WHERE rv2.user_id = u.id AND rv2.acid_type IS NOT NULL) AS top_acid_types,
        (SELECT array_agg(DISTINCT f) FROM reviews rv2, unnest(rv2.fillings) f WHERE rv2.user_id = u.id) AS top_fillings,
        (SELECT array_agg(DISTINCT d) FROM reviews rv2, unnest(rv2.pairing_drinks) d WHERE rv2.user_id = u.id) AS top_pairing_drinks,
        (SELECT array_agg(DISTINCT b.name) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id JOIN brands b ON b.id = p2.brand_id WHERE rv2.user_id = u.id) AS reviewed_brands,
        (SELECT array_agg(DISTINCT p2.category) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id WHERE rv2.user_id = u.id) AS reviewed_categories,
        (SELECT array_agg(DISTINCT mt) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id, unnest(p2.mood_tags) mt WHERE rv2.user_id = u.id) AS top_mood_tags,
        (SELECT array_agg(DISTINCT st) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id, unnest(p2.scene_tags) st WHERE rv2.user_id = u.id) AS top_scene_tags,
        (SELECT array_agg(DISTINCT pt) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id, unnest(p2.pairing_tags) pt WHERE rv2.user_id = u.id) AS top_pairing_tags,
        ROUND(AVG(p.cacao_percentage)::numeric, 1) AS avg_cacao_pct,
        (SELECT MIN(p2.price) || '〜' || MAX(p2.price) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id WHERE rv2.user_id = u.id AND p2.price IS NOT NULL) AS price_range_reviewed
      FROM reviews rv
      JOIN products p ON p.id = rv.product_id
      WHERE rv.user_id = u.id
    ) r ON true
    LEFT JOIN LATERAL (
      SELECT
        COUNT(*)::int AS wishlist_count,
        (SELECT array_agg(DISTINCT p2.category) FROM wishlist wl2 JOIN products p2 ON p2.id = wl2.product_id WHERE wl2.user_id = u.id) AS wishlist_categories,
        (SELECT array_agg(DISTINCT b.name) FROM wishlist wl2 JOIN products p2 ON p2.id = wl2.product_id JOIN brands b ON b.id = p2.brand_id WHERE wl2.user_id = u.id) AS wishlist_brands
      FROM wishlist wl
      WHERE wl.user_id = u.id
    ) w ON true
    WHERE u.is_admin = false
    ORDER BY u.id
  `);

  res.json(rows.rows);
});

router.get("/admin/analytics/segment-summary", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const ageGender = await db.execute(sql`
    SELECT
      u.age_group,
      u.gender,
      COUNT(DISTINCT u.id)::int AS user_count,
      COALESCE(SUM(rc.cnt), 0)::int AS total_reviews,
      ROUND(AVG(rc.avg_rating)::numeric, 2) AS avg_rating,
      ROUND(AVG(rc.avg_sweetness)::numeric, 2) AS avg_sweetness,
      ROUND(AVG(rc.avg_bitterness)::numeric, 2) AS avg_bitterness
    FROM users u
    LEFT JOIN LATERAL (
      SELECT COUNT(*)::int AS cnt, AVG(rv.rating) AS avg_rating, AVG(rv.sweetness) AS avg_sweetness, AVG(rv.bitterness) AS avg_bitterness
      FROM reviews rv WHERE rv.user_id = u.id
    ) rc ON true
    WHERE u.is_admin = false
    GROUP BY u.age_group, u.gender
    ORDER BY u.age_group, u.gender
  `);

  const categoryPopularity = await db.execute(sql`
    SELECT
      p.category,
      COUNT(DISTINCT rv.user_id)::int AS unique_users,
      COUNT(*)::int AS review_count,
      ROUND(AVG(rv.rating)::numeric, 2) AS avg_rating,
      COUNT(DISTINCT wl.user_id)::int AS wishlist_users
    FROM products p
    LEFT JOIN reviews rv ON rv.product_id = p.id
    LEFT JOIN wishlist wl ON wl.product_id = p.id
    WHERE p.status = 'approved'
    GROUP BY p.category
    ORDER BY review_count DESC
  `);

  const brandPopularity = await db.execute(sql`
    SELECT
      b.name AS brand_name,
      b.country,
      COUNT(DISTINCT rv.user_id)::int AS unique_reviewers,
      COUNT(rv.id)::int AS review_count,
      ROUND(AVG(rv.rating)::numeric, 2) AS avg_rating,
      COUNT(DISTINCT wl.user_id)::int AS wishlist_users
    FROM brands b
    JOIN products p ON p.brand_id = b.id
    LEFT JOIN reviews rv ON rv.product_id = p.id
    LEFT JOIN wishlist wl ON wl.product_id = p.id
    WHERE b.status = 'approved'
    GROUP BY b.id, b.name, b.country
    ORDER BY review_count DESC
  `);

  const sceneAnalysis = await db.execute(sql`
    SELECT
      scene,
      COUNT(DISTINCT u.id)::int AS user_count
    FROM users u
    CROSS JOIN unnest(u.choco_scenes) AS scene
    WHERE u.is_admin = false
    GROUP BY scene
    ORDER BY user_count DESC
  `);

  const flavorBySegment = await db.execute(sql`
    SELECT
      u.age_group,
      u.gender,
      flavor,
      COUNT(DISTINCT u.id)::int AS user_count
    FROM users u
    CROSS JOIN unnest(u.flavor_preferences) AS flavor
    WHERE u.is_admin = false
    GROUP BY u.age_group, u.gender, flavor
    ORDER BY user_count DESC
  `);

  const moodTagAnalysis = await db.execute(sql`
    SELECT
      mt AS mood_tag,
      COUNT(DISTINCT rv.user_id)::int AS user_count,
      COUNT(rv.id)::int AS review_count,
      ROUND(AVG(rv.rating)::numeric, 2) AS avg_rating
    FROM reviews rv
    JOIN products p ON p.id = rv.product_id
    CROSS JOIN unnest(p.mood_tags) AS mt
    GROUP BY mt
    ORDER BY review_count DESC
  `);

  const pairingAnalysis = await db.execute(sql`
    SELECT
      d AS drink,
      COUNT(DISTINCT rv.user_id)::int AS user_count,
      COUNT(*)::int AS mention_count,
      ROUND(AVG(rv.rating)::numeric, 2) AS avg_rating_when_paired
    FROM reviews rv
    CROSS JOIN unnest(rv.pairing_drinks) AS d
    GROUP BY d
    ORDER BY mention_count DESC
  `);

  const overview = await db.execute(sql`
    SELECT
      (SELECT COUNT(*)::int FROM users WHERE is_admin = false) AS total_users,
      (SELECT COUNT(*)::int FROM reviews) AS total_reviews,
      (SELECT COUNT(*)::int FROM wishlist) AS total_wishlists,
      (SELECT COUNT(DISTINCT user_id)::int FROM reviews) AS users_with_reviews,
      (SELECT COUNT(DISTINCT user_id)::int FROM wishlist) AS users_with_wishlists,
      (SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews) AS overall_avg_rating
  `);

  res.json({
    overview: overview.rows[0],
    ageGender: ageGender.rows,
    categoryPopularity: categoryPopularity.rows,
    brandPopularity: brandPopularity.rows,
    sceneAnalysis: sceneAnalysis.rows,
    flavorBySegment: flavorBySegment.rows,
    moodTagAnalysis: moodTagAnalysis.rows,
    pairingAnalysis: pairingAnalysis.rows,
  });
});

router.get("/admin/analytics/export/user-profiles", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const rows = await db.execute(sql`
    SELECT
      u.id AS user_id,
      u.nickname,
      u.age_group,
      u.gender,
      u.choco_frequency,
      array_to_string(u.choco_scenes, '|') AS choco_scenes,
      array_to_string(u.flavor_preferences, '|') AS flavor_preferences,
      u.avg_purchase_price,
      u.favorite_brands,
      u.created_at AS registered_at,
      COALESCE(rc.review_count, 0) AS review_count,
      rc.avg_rating,
      rc.avg_sweetness,
      rc.avg_bitterness,
      rc.most_reviewed_category,
      array_to_string(rc.top_textures, '|') AS top_textures,
      array_to_string(rc.top_pairing_drinks, '|') AS top_pairing_drinks,
      array_to_string(rc.reviewed_brands, '|') AS reviewed_brands,
      array_to_string(rc.reviewed_categories, '|') AS reviewed_categories,
      array_to_string(rc.top_mood_tags, '|') AS top_mood_tags,
      array_to_string(rc.top_scene_tags, '|') AS top_scene_tags,
      array_to_string(rc.top_pairing_tags, '|') AS top_pairing_tags,
      rc.avg_cacao_pct,
      COALESCE(wc.wishlist_count, 0) AS wishlist_count,
      array_to_string(wc.wishlist_categories, '|') AS wishlist_categories,
      array_to_string(wc.wishlist_brands, '|') AS wishlist_brands
    FROM users u
    LEFT JOIN LATERAL (
      SELECT
        COUNT(*)::int AS review_count,
        ROUND(AVG(rv.rating)::numeric, 2) AS avg_rating,
        ROUND(AVG(rv.sweetness)::numeric, 2) AS avg_sweetness,
        ROUND(AVG(rv.bitterness)::numeric, 2) AS avg_bitterness,
        (SELECT p2.category FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id WHERE rv2.user_id = u.id GROUP BY p2.category ORDER BY COUNT(*) DESC LIMIT 1) AS most_reviewed_category,
        (SELECT array_agg(DISTINCT t) FROM reviews rv2, unnest(rv2.textures) t WHERE rv2.user_id = u.id) AS top_textures,
        (SELECT array_agg(DISTINCT d) FROM reviews rv2, unnest(rv2.pairing_drinks) d WHERE rv2.user_id = u.id) AS top_pairing_drinks,
        (SELECT array_agg(DISTINCT b.name) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id JOIN brands b ON b.id = p2.brand_id WHERE rv2.user_id = u.id) AS reviewed_brands,
        (SELECT array_agg(DISTINCT p2.category) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id WHERE rv2.user_id = u.id) AS reviewed_categories,
        (SELECT array_agg(DISTINCT mt) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id, unnest(p2.mood_tags) mt WHERE rv2.user_id = u.id) AS top_mood_tags,
        (SELECT array_agg(DISTINCT st) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id, unnest(p2.scene_tags) st WHERE rv2.user_id = u.id) AS top_scene_tags,
        (SELECT array_agg(DISTINCT pt) FROM reviews rv2 JOIN products p2 ON p2.id = rv2.product_id, unnest(p2.pairing_tags) pt WHERE rv2.user_id = u.id) AS top_pairing_tags,
        ROUND(AVG(p.cacao_percentage)::numeric, 1) AS avg_cacao_pct
      FROM reviews rv
      JOIN products p ON p.id = rv.product_id
      WHERE rv.user_id = u.id
    ) rc ON true
    LEFT JOIN LATERAL (
      SELECT
        COUNT(*)::int AS wishlist_count,
        (SELECT array_agg(DISTINCT p2.category) FROM wishlist wl2 JOIN products p2 ON p2.id = wl2.product_id WHERE wl2.user_id = u.id) AS wishlist_categories,
        (SELECT array_agg(DISTINCT b.name) FROM wishlist wl2 JOIN products p2 ON p2.id = wl2.product_id JOIN brands b ON b.id = p2.brand_id WHERE wl2.user_id = u.id) AS wishlist_brands
      FROM wishlist wl
      WHERE wl.user_id = u.id
    ) wc ON true
    WHERE u.is_admin = false
    ORDER BY u.id
  `);

  const headers = [
    "ユーザーID", "ニックネーム", "年代", "性別", "チョコ購入頻度",
    "チョコシーン", "フレーバー好み", "平均購入価格帯", "好きなブランド(自由記述)",
    "登録日", "レビュー数", "平均評価", "平均甘さ", "平均苦さ",
    "最多レビューカテゴリ", "食感傾向", "ペアリングドリンク",
    "レビュー済みブランド", "レビュー済みカテゴリ",
    "ムードタグ", "シーンタグ", "ペアリングタグ",
    "平均カカオ%", "ウィッシュリスト数", "ウィッシュリストカテゴリ", "ウィッシュリストブランド"
  ];

  const fields = [
    "user_id", "nickname", "age_group", "gender", "choco_frequency",
    "choco_scenes", "flavor_preferences", "avg_purchase_price", "favorite_brands",
    "registered_at", "review_count", "avg_rating", "avg_sweetness", "avg_bitterness",
    "most_reviewed_category", "top_textures", "top_pairing_drinks",
    "reviewed_brands", "reviewed_categories",
    "top_mood_tags", "top_scene_tags", "top_pairing_tags",
    "avg_cacao_pct", "wishlist_count", "wishlist_categories", "wishlist_brands"
  ];

  const bom = "\uFEFF";
  const csvLines = [headers.join(",")];
  for (const row of rows.rows) {
    const r = row as Record<string, unknown>;
    const line = fields.map(f => {
      const v = r[f];
      if (v == null) return "";
      const s = String(v);
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    });
    csvLines.push(line.join(","));
  }

  const csv = bom + csvLines.join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="cacaolog_user_profiles.csv"');
  res.send(csv);
});

router.get("/admin/analytics/export/segment-summary", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const sheets: Array<{ name: string; headers: string[]; rows: string[][] }> = [];

  const ageGender = await db.execute(sql`
    SELECT u.age_group, u.gender, COUNT(DISTINCT u.id)::int AS user_count,
      COALESCE(SUM(rc.cnt), 0)::int AS total_reviews,
      ROUND(AVG(rc.avg_rating)::numeric, 2) AS avg_rating,
      ROUND(AVG(rc.avg_sweetness)::numeric, 2) AS avg_sweetness,
      ROUND(AVG(rc.avg_bitterness)::numeric, 2) AS avg_bitterness
    FROM users u LEFT JOIN LATERAL (
      SELECT COUNT(*)::int AS cnt, AVG(rv.rating) AS avg_rating, AVG(rv.sweetness) AS avg_sweetness, AVG(rv.bitterness) AS avg_bitterness
      FROM reviews rv WHERE rv.user_id = u.id
    ) rc ON true WHERE u.is_admin = false GROUP BY u.age_group, u.gender ORDER BY u.age_group, u.gender
  `);
  sheets.push({
    name: "セグメント別集計",
    headers: ["年代", "性別", "ユーザー数", "レビュー数", "平均評価", "平均甘さ", "平均苦さ"],
    rows: ageGender.rows.map((r: Record<string, unknown>) => [
      String(r.age_group ?? ""), String(r.gender ?? ""), String(r.user_count ?? 0),
      String(r.total_reviews ?? 0), String(r.avg_rating ?? ""), String(r.avg_sweetness ?? ""), String(r.avg_bitterness ?? "")
    ])
  });

  const categoryPop = await db.execute(sql`
    SELECT p.category, COUNT(DISTINCT rv.user_id)::int AS unique_users, COUNT(rv.id)::int AS review_count,
      ROUND(AVG(rv.rating)::numeric, 2) AS avg_rating, COUNT(DISTINCT wl.user_id)::int AS wishlist_users
    FROM products p LEFT JOIN reviews rv ON rv.product_id = p.id LEFT JOIN wishlist wl ON wl.product_id = p.id
    WHERE p.status = 'approved' GROUP BY p.category ORDER BY review_count DESC
  `);
  sheets.push({
    name: "カテゴリ別人気",
    headers: ["カテゴリ", "レビューユーザー数", "レビュー数", "平均評価", "ウィッシュリストユーザー数"],
    rows: categoryPop.rows.map((r: Record<string, unknown>) => [
      String(r.category ?? ""), String(r.unique_users ?? 0), String(r.review_count ?? 0),
      String(r.avg_rating ?? ""), String(r.wishlist_users ?? 0)
    ])
  });

  const brandPop = await db.execute(sql`
    SELECT b.name AS brand_name, b.country, COUNT(DISTINCT rv.user_id)::int AS unique_reviewers,
      COUNT(rv.id)::int AS review_count, ROUND(AVG(rv.rating)::numeric, 2) AS avg_rating,
      COUNT(DISTINCT wl.user_id)::int AS wishlist_users
    FROM brands b JOIN products p ON p.brand_id = b.id LEFT JOIN reviews rv ON rv.product_id = p.id
    LEFT JOIN wishlist wl ON wl.product_id = p.id WHERE b.status = 'approved'
    GROUP BY b.id, b.name, b.country ORDER BY review_count DESC
  `);
  sheets.push({
    name: "ブランド別人気",
    headers: ["ブランド名", "国", "レビューユーザー数", "レビュー数", "平均評価", "ウィッシュリストユーザー数"],
    rows: brandPop.rows.map((r: Record<string, unknown>) => [
      String(r.brand_name ?? ""), String(r.country ?? ""), String(r.unique_reviewers ?? 0),
      String(r.review_count ?? 0), String(r.avg_rating ?? ""), String(r.wishlist_users ?? 0)
    ])
  });

  const flavorSeg = await db.execute(sql`
    SELECT u.age_group, u.gender, flavor, COUNT(DISTINCT u.id)::int AS user_count
    FROM users u CROSS JOIN unnest(u.flavor_preferences) AS flavor WHERE u.is_admin = false
    GROUP BY u.age_group, u.gender, flavor ORDER BY user_count DESC
  `);
  sheets.push({
    name: "フレーバー×セグメント",
    headers: ["年代", "性別", "フレーバー", "ユーザー数"],
    rows: flavorSeg.rows.map((r: Record<string, unknown>) => [
      String(r.age_group ?? ""), String(r.gender ?? ""), String(r.flavor ?? ""), String(r.user_count ?? 0)
    ])
  });

  const sceneSeg = await db.execute(sql`
    SELECT scene, u.age_group, u.gender, COUNT(DISTINCT u.id)::int AS user_count
    FROM users u CROSS JOIN unnest(u.choco_scenes) AS scene WHERE u.is_admin = false
    GROUP BY scene, u.age_group, u.gender ORDER BY user_count DESC
  `);
  sheets.push({
    name: "消費シーン×セグメント",
    headers: ["消費シーン", "年代", "性別", "ユーザー数"],
    rows: sceneSeg.rows.map((r: Record<string, unknown>) => [
      String(r.scene ?? ""), String(r.age_group ?? ""), String(r.gender ?? ""), String(r.user_count ?? 0)
    ])
  });

  const pairingDrinks = await db.execute(sql`
    SELECT d AS drink, COUNT(DISTINCT rv.user_id)::int AS user_count, COUNT(*)::int AS mention_count,
      ROUND(AVG(rv.rating)::numeric, 2) AS avg_rating_when_paired
    FROM reviews rv CROSS JOIN unnest(rv.pairing_drinks) AS d GROUP BY d ORDER BY mention_count DESC
  `);
  sheets.push({
    name: "ペアリングドリンク",
    headers: ["ドリンク", "ユーザー数", "回答数", "ペアリング時平均評価"],
    rows: pairingDrinks.rows.map((r: Record<string, unknown>) => [
      String(r.drink ?? ""), String(r.user_count ?? 0), String(r.mention_count ?? 0), String(r.avg_rating_when_paired ?? "")
    ])
  });

  const bom = "\uFEFF";
  const csvParts: string[] = [];
  for (const sheet of sheets) {
    csvParts.push(`[${sheet.name}]`);
    csvParts.push(sheet.headers.join(","));
    for (const row of sheet.rows) {
      csvParts.push(row.map(v => {
        if (v.includes(",") || v.includes('"') || v.includes("\n")) return '"' + v.replace(/"/g, '""') + '"';
        return v;
      }).join(","));
    }
    csvParts.push("");
  }

  const csv = bom + csvParts.join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="cacaolog_segment_summary.csv"');
  res.send(csv);
});

export default router;
