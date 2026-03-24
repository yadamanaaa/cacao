import { Router, type IRouter } from "express";
import { db, chocolatesTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import {
  GetRecommendationsBody,
  GetRecommendationsResponse,
} from "@workspace/api-zod";

const moodMap: Record<string, { tags: string[]; reason: string }> = {
  "リラックスしたい": {
    tags: ["リラックス", "癒し"],
    reason: "リラックスしたい気分にぴったりな、穏やかで優しい味わいのチョコレートをお選びしました。カカオのアロマとまろやかな口どけが心を落ち着かせてくれます。",
  },
  "元気を出したい": {
    tags: ["元気", "エナジー"],
    reason: "元気を出したい時におすすめの、力強い味わいのチョコレートです。カカオの豊かな風味がエネルギーを与えてくれます。",
  },
  "集中したい": {
    tags: ["集中", "ビター"],
    reason: "集中力を高めたい時に最適な、カカオ含有量の高いビターチョコレートをセレクトしました。テオブロミンが頭をスッキリさせます。",
  },
  "ご褒美": {
    tags: ["ご褒美", "贅沢"],
    reason: "自分へのご褒美にふさわしい、贅沢で特別感のあるチョコレートをお選びしました。至福のひとときをお楽しみください。",
  },
  "ロマンティック": {
    tags: ["ロマンティック", "特別"],
    reason: "ロマンティックな気分を高める、華やかで繊細な味わいのチョコレートです。大切な人との時間をさらに甘く彩ります。",
  },
  "甘いものが食べたい": {
    tags: ["スイート", "甘い"],
    reason: "甘いもの欲を満たしてくれる、リッチで甘美なチョコレートをセレクトしました。心も体も満足する甘さです。",
  },
};

const sceneMap: Record<string, { tags: string[]; reason: string }> = {
  "仕事中": {
    tags: ["仕事", "集中"],
    reason: "仕事の合間にぴったりな、手軽に楽しめるチョコレートです。集中力を維持しながら小さな幸せを味わえます。",
  },
  "デート": {
    tags: ["デート", "ロマンティック"],
    reason: "デートシーンを彩る、洗練された味わいのチョコレートをセレクトしました。会話が弾む特別な一品です。",
  },
  "お土産": {
    tags: ["お土産", "ギフト"],
    reason: "お土産にぴったりな、見た目も味も喜ばれるチョコレートです。贈る相手の笑顔が思い浮かびます。",
  },
  "パーティー": {
    tags: ["パーティー", "シェア"],
    reason: "パーティーで皆と楽しめる、華やかでシェアしやすいチョコレートをお選びしました。",
  },
  "一人の時間": {
    tags: ["一人", "癒し", "リラックス"],
    reason: "一人の贅沢な時間にぴったりな、じっくり味わえるチョコレートです。自分だけの特別なひとときを。",
  },
  "読書タイム": {
    tags: ["読書", "リラックス", "集中"],
    reason: "読書のお供に最適な、邪魔にならない上品な味わいのチョコレートです。物語の世界に没頭しながら楽しめます。",
  },
};

const router: IRouter = Router();

router.post("/recommend", async (req, res): Promise<void> => {
  const parsed = GetRecommendationsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let tags: string[] = [];
  let reason = "あなたにぴったりのチョコレートをお選びしました。";

  if (parsed.data.mood && moodMap[parsed.data.mood]) {
    tags = [...tags, ...moodMap[parsed.data.mood].tags];
    reason = moodMap[parsed.data.mood].reason;
  }

  if (parsed.data.scene && sceneMap[parsed.data.scene]) {
    tags = [...tags, ...sceneMap[parsed.data.scene].tags];
    if (!parsed.data.mood) {
      reason = sceneMap[parsed.data.scene].reason;
    }
  }

  let chocolates;
  if (tags.length > 0) {
    chocolates = await db
      .select()
      .from(chocolatesTable)
      .where(
        sql`${chocolatesTable.moodTags} && ARRAY[${sql.join(tags.map(t => sql`${t}`), sql`, `)}]::text[] OR ${chocolatesTable.sceneTags} && ARRAY[${sql.join(tags.map(t => sql`${t}`), sql`, `)}]::text[]`
      )
      .limit(6);

    if (chocolates.length === 0) {
      chocolates = await db
        .select()
        .from(chocolatesTable)
        .orderBy(sql`RANDOM()`)
        .limit(6);
      reason = "お好みに近いチョコレートをランダムにお選びしました。ぜひお試しください。";
    }
  } else if (parsed.data.freeText) {
    const search = `%${parsed.data.freeText}%`;
    chocolates = await db
      .select()
      .from(chocolatesTable)
      .where(
        sql`${chocolatesTable.name} ILIKE ${search} OR ${chocolatesTable.brand} ILIKE ${search} OR ${chocolatesTable.description} ILIKE ${search} OR array_to_string(${chocolatesTable.moodTags}, ',') ILIKE ${search} OR array_to_string(${chocolatesTable.sceneTags}, ',') ILIKE ${search}`
      )
      .limit(6);

    if (chocolates.length === 0) {
      chocolates = await db
        .select()
        .from(chocolatesTable)
        .orderBy(sql`RANDOM()`)
        .limit(6);
      reason = `「${parsed.data.freeText}」に関連するチョコレートは見つかりませんでしたが、おすすめをお選びしました。`;
    } else {
      reason = `「${parsed.data.freeText}」に関連するおすすめチョコレートです。`;
    }
  } else {
    chocolates = await db
      .select()
      .from(chocolatesTable)
      .orderBy(sql`RANDOM()`)
      .limit(6);
    reason = "今日のおすすめチョコレートをランダムにお選びしました。";
  }

  res.json(GetRecommendationsResponse.parse({ chocolates, reason }));
});

export default router;
