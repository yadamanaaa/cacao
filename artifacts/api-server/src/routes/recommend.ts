import { Router, type IRouter } from "express";
import { db, chocolatesTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import {
  GetRecommendationsBody,
  GetRecommendationsResponse,
} from "@workspace/api-zod";

const moodMap: Record<string, { tags: string[]; reason: string }> = {
  "ゆっくりしたい": {
    tags: ["リラックス", "癒し", "夜"],
    reason: "ゆっくりとした夜の時間にぴったりな、穏やかで優しい味わいのチョコレートをお選びしました。カカオのアロマとまろやかな口どけが心を落ち着かせてくれます。",
  },
  "集中したい": {
    tags: ["集中", "ビター", "仕事"],
    reason: "集中力を高めたい時に最適な、カカオ含有量の高いビターチョコレートをセレクトしました。テオブロミンが頭をスッキリさせます。",
  },
  "祝いたい": {
    tags: ["お祝い", "特別", "ロマンティック", "贅沢"],
    reason: "大切な人と過ごす特別な日にふさわしい、華やかで洗練されたチョコレートをお選びしました。記念日を甘く彩ります。",
  },
  "贈り物": {
    tags: ["ギフト", "お土産", "特別", "贅沢"],
    reason: "大切な人への贈り物にぴったりな、見た目も味も喜ばれる上質なチョコレートです。感謝の気持ちを込めて贈りましょう。",
  },
  "疲れた": {
    tags: ["癒し", "ご褒美", "スイート", "元気"],
    reason: "お疲れさまでした。疲れた体と心を癒してくれる、優しい甘さのチョコレートをセレクトしました。仕事後のご褒美にどうぞ。",
  },
  "冒険したい": {
    tags: ["冒険", "シングルオリジン", "ユニーク", "スパイス"],
    reason: "新しい味の冒険に出かけましょう！個性的で驚きのある味わいのチョコレートをお選びしました。まだ見ぬ美味しさとの出会いを。",
  },
  "朝の一口": {
    tags: ["朝", "元気", "エナジー", "集中"],
    reason: "一日の始まりにぴったりな、すっきりとした味わいのチョコレートです。朝のひと粒で気持ちの良いスタートを切りましょう。",
  },
  "自分へご褒美": {
    tags: ["ご褒美", "贅沢", "特別", "一人"],
    reason: "頑張った自分へのご褒美にふさわしい、特別感のあるチョコレートをお選びしました。至福のひとりの時間をお楽しみください。",
  },
};

const pairingMap: Record<string, { tags: string[]; reason: string }> = {
  "コーヒー": {
    tags: ["コーヒー"],
    reason: "コーヒーとの相性が抜群な、ビターでコクのあるチョコレートをセレクトしました。カカオとコーヒーの深い味わいが絶妙にマッチします。",
  },
  "ウイスキー": {
    tags: ["ウイスキー"],
    reason: "ウイスキーと合わせたい、スモーキーで深みのあるチョコレートです。大人の贅沢な時間をお楽しみください。",
  },
  "赤ワイン": {
    tags: ["赤ワイン"],
    reason: "赤ワインとのマリアージュを楽しめる、フルーティーでリッチなチョコレートをお選びしました。ワインの香りとカカオの余韻が重なります。",
  },
  "お茶・紅茶": {
    tags: ["お茶", "紅茶"],
    reason: "お茶や紅茶との組み合わせに最適な、繊細で上品な味わいのチョコレートです。穏やかなティータイムにぴったりです。",
  },
  "牛乳": {
    tags: ["牛乳", "ミルク"],
    reason: "牛乳と一緒に楽しみたい、優しくて甘い味わいのチョコレートをセレクトしました。ミルクのまろやかさがチョコの味を引き立てます。",
  },
  "シャンパン": {
    tags: ["シャンパン"],
    reason: "シャンパンとの華やかなマリアージュを楽しめるチョコレートです。特別な乾杯のお供にぴったりの一品。",
  },
  "なし（そのまま）": {
    tags: [],
    reason: "チョコレートそのものの味わいをじっくり楽しめる一品をお選びしました。素材の良さが際立つ逸品です。",
  },
};

const router: IRouter = Router();

router.post("/recommend", async (req, res): Promise<void> => {
  const parsed = GetRecommendationsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let moodTags: string[] = [];
  let pairingTags: string[] = [];
  let reasons: string[] = [];

  if (parsed.data.mood && moodMap[parsed.data.mood]) {
    moodTags = [...moodTags, ...moodMap[parsed.data.mood].tags];
    reasons.push(moodMap[parsed.data.mood].reason);
  }

  if (parsed.data.pairing && pairingMap[parsed.data.pairing]) {
    pairingTags = [...pairingTags, ...pairingMap[parsed.data.pairing].tags];
    if (reasons.length === 0) {
      reasons.push(pairingMap[parsed.data.pairing].reason);
    }
  }

  let chocolates;
  const reason = reasons.length > 0 ? reasons[0] : "あなたにぴったりのチョコレートをお選びしました。";

  if (moodTags.length > 0 && pairingTags.length > 0) {
    chocolates = await db
      .select()
      .from(chocolatesTable)
      .where(
        sql`(${chocolatesTable.moodTags} && ARRAY[${sql.join(moodTags.map(t => sql`${t}`), sql`, `)}]::text[] OR ${chocolatesTable.sceneTags} && ARRAY[${sql.join(moodTags.map(t => sql`${t}`), sql`, `)}]::text[]) AND ${chocolatesTable.pairingTags} && ARRAY[${sql.join(pairingTags.map(t => sql`${t}`), sql`, `)}]::text[]`
      )
      .limit(6);

    if (chocolates.length === 0) {
      chocolates = await db
        .select()
        .from(chocolatesTable)
        .where(
          sql`${chocolatesTable.moodTags} && ARRAY[${sql.join(moodTags.map(t => sql`${t}`), sql`, `)}]::text[] OR ${chocolatesTable.sceneTags} && ARRAY[${sql.join(moodTags.map(t => sql`${t}`), sql`, `)}]::text[]`
        )
        .limit(6);
    }
  } else if (moodTags.length > 0) {
    chocolates = await db
      .select()
      .from(chocolatesTable)
      .where(
        sql`${chocolatesTable.moodTags} && ARRAY[${sql.join(moodTags.map(t => sql`${t}`), sql`, `)}]::text[] OR ${chocolatesTable.sceneTags} && ARRAY[${sql.join(moodTags.map(t => sql`${t}`), sql`, `)}]::text[]`
      )
      .limit(6);
  } else if (pairingTags.length > 0) {
    chocolates = await db
      .select()
      .from(chocolatesTable)
      .where(
        sql`${chocolatesTable.pairingTags} && ARRAY[${sql.join(pairingTags.map(t => sql`${t}`), sql`, `)}]::text[]`
      )
      .limit(6);
  } else if (parsed.data.freeText) {
    const search = `%${parsed.data.freeText}%`;
    chocolates = await db
      .select()
      .from(chocolatesTable)
      .where(
        sql`${chocolatesTable.name} ILIKE ${search} OR ${chocolatesTable.brand} ILIKE ${search} OR ${chocolatesTable.description} ILIKE ${search} OR array_to_string(${chocolatesTable.moodTags}, ',') ILIKE ${search} OR array_to_string(${chocolatesTable.sceneTags}, ',') ILIKE ${search}`
      )
      .limit(6);

    const found = chocolates.length > 0;
    if (!found) {
      chocolates = await db
        .select()
        .from(chocolatesTable)
        .orderBy(sql`RANDOM()`)
        .limit(6);
    }

    res.json(GetRecommendationsResponse.parse({
      chocolates,
      reason: found
        ? `「${parsed.data.freeText}」に関連するおすすめチョコレートです。`
        : `「${parsed.data.freeText}」に関連するチョコレートは見つかりませんでしたが、おすすめをお選びしました。`,
    }));
    return;
  } else {
    chocolates = await db
      .select()
      .from(chocolatesTable)
      .orderBy(sql`RANDOM()`)
      .limit(6);

    res.json(GetRecommendationsResponse.parse({
      chocolates,
      reason: "今日のおすすめチョコレートをランダムにお選びしました。",
    }));
    return;
  }

  if (!chocolates || chocolates.length === 0) {
    chocolates = await db
      .select()
      .from(chocolatesTable)
      .orderBy(sql`RANDOM()`)
      .limit(6);
  }

  res.json(GetRecommendationsResponse.parse({ chocolates, reason }));
});

export default router;
