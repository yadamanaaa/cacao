import { Router, type IRouter } from "express";
import { db, productsTable, brandsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

interface DiagnosisResult {
  title: string;
  description: string;
  chocolateType: string;
  traits: string[];
  advice: string;
  tags: string[];
}

const personalityResults: Record<string, DiagnosisResult> = {
  adventurous: {
    title: "冒険家タイプ",
    description: "あなたは新しい味や体験を求める好奇心旺盛な人。シングルオリジンのダークチョコレートで世界を旅しましょう。",
    chocolateType: "シングルオリジン・ダークチョコレート",
    traits: ["好奇心旺盛", "チャレンジ精神", "感性が豊か"],
    advice: "いつもと違う産地のチョコレートを試してみましょう。新しい発見があるはずです。",
    tags: ["冒険", "シングルオリジン"],
  },
  romantic: {
    title: "ロマンティストタイプ",
    description: "あなたは美しいものや感動を大切にする繊細な心の持ち主。フレーバーチョコレートの華やかな世界がお似合いです。",
    chocolateType: "フレーバー・プラリネチョコレート",
    traits: ["繊細", "美意識が高い", "感受性豊か"],
    advice: "ローズやラベンダーなどの花の香りを纏ったチョコレートで、日常に小さなロマンスを。",
    tags: ["ロマンティック", "特別"],
  },
  classic: {
    title: "クラシックタイプ",
    description: "あなたは伝統と品質を重んじる堅実な人。老舗ブランドのミルクチョコレートで確かな味わいを楽しみましょう。",
    chocolateType: "クラシック・ミルクチョコレート",
    traits: ["堅実", "信頼性重視", "伝統を大切にする"],
    advice: "歴史あるブランドのスタンダード商品を改めて味わってみてください。定番の中に奥深さを発見できます。",
    tags: ["クラシック", "定番"],
  },
  creative: {
    title: "クリエイタータイプ",
    description: "あなたは独創的なアイデアと遊び心を持つ人。ユニークなフレーバーコンビネーションのチョコレートがぴったりです。",
    chocolateType: "ユニーク・フレーバーチョコレート",
    traits: ["独創的", "遊び心", "型にはまらない"],
    advice: "スパイスやハーブを使った斬新なチョコレートに挑戦してみましょう。あなたの創造性がさらに刺激されます。",
    tags: ["ユニーク", "スパイス"],
  },
};

const moodConditionResults: Record<string, DiagnosisResult> = {
  stressed: {
    title: "リラックスが必要なあなたへ",
    description: "ストレスを感じている時は、マグネシウム豊富なダークチョコレートがおすすめ。カカオには心を落ち着かせる効果があります。",
    chocolateType: "ハイカカオ・ダークチョコレート",
    traits: ["ストレス過多", "休息が必要", "心の充電"],
    advice: "70%以上のダークチョコレートをゆっくり味わうことで、心身のリラックスに。深呼吸しながら一口ずつ楽しんでみてください。",
    tags: ["リラックス", "癒し"],
  },
  tired: {
    title: "エネルギーチャージが必要なあなたへ",
    description: "疲れている時は、甘くてエネルギーになるチョコレートで体と心を癒しましょう。",
    chocolateType: "ミルクチョコレート・プラリネ",
    traits: ["疲労感", "エネルギー不足", "甘いもの欲"],
    advice: "ナッツ入りのミルクチョコレートで良質なエネルギー補給を。少し休憩を取る時間も大切にしてください。",
    tags: ["元気", "エナジー"],
  },
  happy: {
    title: "幸せ気分をさらに高めるために",
    description: "ハッピーな気分の時は、特別なチョコレートでさらに気分を高めましょう。幸福ホルモンの分泌を促します。",
    chocolateType: "プレミアム・トリュフチョコレート",
    traits: ["幸福感", "ポジティブ", "充実"],
    advice: "とっておきのチョコレートを開けるのに最適なタイミングです。大切な人と分け合うとさらに幸せが広がります。",
    tags: ["ご褒美", "贅沢"],
  },
  focused: {
    title: "集中モードのあなたへ",
    description: "集中したい時は、テオブロミンを多く含むハイカカオチョコレートが最適。脳の働きをサポートします。",
    chocolateType: "85%以上ダークチョコレート",
    traits: ["集中力", "知的好奇心", "目標達成志向"],
    advice: "作業の合間に少量のダークチョコレートを。カフェインよりも穏やかに集中力を維持できます。",
    tags: ["集中", "ビター"],
  },
};

const productWithBrand = {
  id: productsTable.id,
  brandId: productsTable.brandId,
  brandName: brandsTable.name,
  name: productsTable.name,
  category: productsTable.category,
  origin: productsTable.origin,
  cacaoPercentage: productsTable.cacaoPercentage,
  flavorProfile: productsTable.flavorProfile,
  description: productsTable.description,
  imageUrl: productsTable.imageUrl,
  price: productsTable.price,
  moodTags: productsTable.moodTags,
  sceneTags: productsTable.sceneTags,
  pairingTags: productsTable.pairingTags,
  shape: productsTable.shape,
  ingredients: productsTable.ingredients,
  salesChannel: productsTable.salesChannel,
  method: productsTable.method,
  certifications: productsTable.certifications,
  sweetnessLevel: productsTable.sweetnessLevel,
  bitternessLevel: productsTable.bitternessLevel,
};

const router: IRouter = Router();

router.post("/diagnosis", async (req, res): Promise<void> => {
  const { diagnosisType, answers } = req.body || {};

  if (!diagnosisType || !Array.isArray(answers)) {
    res.status(400).json({ error: "diagnosisType and answers are required" });
    return;
  }

  let result: DiagnosisResult;

  interface AnswerEntry { questionId?: string; answer: string }
  const typedAnswers = answers as AnswerEntry[];

  if (diagnosisType === "personality") {
    const answerValues = typedAnswers.map((a) => a.answer);
    const counts: Record<string, number> = {};
    for (const val of answerValues) {
      counts[val] = (counts[val] || 0) + 1;
    }
    const topType = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "classic";
    result = personalityResults[topType] || personalityResults["classic"];
  } else {
    const answerValues = typedAnswers.map((a) => a.answer);
    const counts: Record<string, number> = {};
    for (const val of answerValues) {
      counts[val] = (counts[val] || 0) + 1;
    }
    const topType = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "happy";
    result = moodConditionResults[topType] || moodConditionResults["happy"];
  }

  let chocolates = await db
    .select(productWithBrand)
    .from(productsTable)
    .innerJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
    .where(
      sql`${productsTable.status} = 'approved' AND ${productsTable.moodTags} && ARRAY[${sql.join(result.tags.map(t => sql`${t}`), sql`, `)}]::text[]`
    )
    .limit(3);

  if (chocolates.length === 0) {
    chocolates = await db
      .select(productWithBrand)
      .from(productsTable)
      .innerJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
      .where(eq(productsTable.status, "approved"))
      .orderBy(sql`RANDOM()`)
      .limit(3);
  }

  res.json({
    ...result,
    recommendedChocolates: chocolates,
  });
});

export default router;
