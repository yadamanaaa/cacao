import { db, brandsTable, productsTable, reviewsTable, reviewReportsTable, duplicateReportsTable } from "@workspace/db";

interface BrandData {
  name: string;
  country: string;
  description: string;
}

interface ProductData {
  brandName: string;
  name: string;
  category: string;
  origin: string;
  cacaoPercentage: number;
  flavorProfile: string[];
  description: string;
  imageUrl: string | null;
  price: string;
  moodTags: string[];
  sceneTags: string[];
  pairingTags: string[];
  shape: string;
  ingredients: string;
  salesChannel: string;
  method: string;
  certifications: string[];
  sweetnessLevel: number;
  bitternessLevel: number;
}

const brands: BrandData[] = [
  { name: "明治", country: "日本", description: "1916年創業の日本を代表する菓子メーカー。チョコレートの品質にこだわり、カカオの調達から製造まで一貫管理しています。" },
  { name: "ゴディバ", country: "ベルギー", description: "1926年にベルギー・ブリュッセルで創業。ベルギーの伝統的なチョコレート製法を守りながら、世界中で愛される高級チョコレートブランドです。" },
  { name: "ロイズ", country: "日本", description: "1983年に北海道で創業。北海道の新鮮な素材を活かしたチョコレートづくりで知られ、生チョコレートの先駆者として広く親しまれています。" },
  { name: "リンツ", country: "スイス", description: "1845年にスイスで創業。世界で初めてコンチング（長時間練り上げ）製法を開発し、なめらかなチョコレートの歴史を変えたブランドです。" },
  { name: "メリーチョコレート", country: "日本", description: "1950年創業の日本のチョコレートメーカー。バレンタインデーにチョコレートを贈る文化を日本に根付かせた先駆者です。" },
  { name: "ヴァローナ", country: "フランス", description: "1922年にフランスで創業。世界のトップパティシエから絶大な信頼を得るプロフェッショナル向けチョコレートメーカーです。" },
  { name: "ピエール・マルコリーニ", country: "ベルギー", description: "ベルギーを代表するショコラティエ。カカオ豆の選定から焙煎、仕上げまで全て自社で行う数少ないショコラティエです。" },
  { name: "ジャン＝ポール・エヴァン", country: "フランス", description: "フランスの伝説的なショコラティエ。カカオを「果物」として捉え、素材の個性を最大限に引き出すチョコレート作りを追求しています。" },
  { name: "ダンデライオン", country: "アメリカ", description: "サンフランシスコ発のBean to Barチョコレートメーカー。カカオ豆の選定から板チョコになるまで全工程を自社で行っています。" },
  { name: "メゾンカカオ", country: "日本", description: "鎌倉発のアロマ生チョコレート専門店。新鮮なフルーツとカカオの「香り」にこだわり、五感で楽しめるチョコレートを提供しています。" },
  { name: "カファレル", country: "イタリア", description: "1826年にイタリア・トリノで創業。ジャンドゥーヤの発明者として知られ、200年近い歴史を持つ老舗チョコレートブランドです。" },
  { name: "ロッテ", country: "日本", description: "1948年創業。「ガーナチョコレート」は1964年の発売以来、日本のチョコレートの定番として親しまれています。" },
];

const products: ProductData[] = [
  { brandName: "明治", name: "カカオ70% ビターチョコレート", category: "ダーク", origin: "ガーナ", cacaoPercentage: 70, flavorProfile: ["ビター", "フルーティー", "ナッツ"], description: "カカオ70%の深い味わい。ガーナ産カカオ豆を丁寧に焙煎し、フルーティーな酸味とナッツのような香ばしさが特徴。", imageUrl: null, price: "¥250", moodTags: ["集中", "ビター", "リラックス", "朝", "元気"], sceneTags: ["仕事", "読書", "一人", "コーヒーと"], pairingTags: ["コーヒー", "ウイスキー", "お茶"], shape: "タブレット（板状）", ingredients: "カカオマス、砂糖、ココアバター、乳化剤", salesChannel: "コンビニ・スーパー・ドラッグストア", method: "独自焙煎 — ガーナ産カカオ豆100%", certifications: [], sweetnessLevel: 2, bitternessLevel: 4 },
  { brandName: "ゴディバ", name: "ミルクチョコレート", category: "ミルク", origin: "ベルギー", cacaoPercentage: 32, flavorProfile: ["クリーミー", "バニラ", "キャラメル"], description: "なめらかな口どけのベルギー産ミルクチョコレート。バニラの甘い香りとキャラメルのようなコクが調和した一品。", imageUrl: null, price: "¥500", moodTags: ["ご褒美", "贅沢", "ロマンティック", "お祝い", "特別"], sceneTags: ["デート", "ギフト", "お土産", "イベント"], pairingTags: ["紅茶", "お茶", "牛乳", "シャンパン"], shape: "プラリネ（一粒）", ingredients: "砂糖、ココアバター、全粉乳、カカオマス、バニラ", salesChannel: "百貨店・直営店・EC", method: "ベルギー伝統製法 — コンチング72時間", certifications: ["UTZ認証"], sweetnessLevel: 4, bitternessLevel: 1 },
  { brandName: "ロイズ", name: "抹茶トリュフ", category: "トリュフ", origin: "日本", cacaoPercentage: 35, flavorProfile: ["抹茶", "クリーミー", "ほろ苦"], description: "宇治抹茶を贅沢に使用したトリュフチョコレート。抹茶のほろ苦さとホワイトチョコのまろやかさが絶妙。", imageUrl: null, price: "¥800", moodTags: ["癒し", "リラックス", "特別", "ご褒美"], sceneTags: ["お土産", "ギフト", "一人", "食後"], pairingTags: ["お茶", "紅茶", "牛乳"], shape: "トリュフ（球状）", ingredients: "ホワイトチョコレート、生クリーム、宇治抹茶、ココアパウダー", salesChannel: "直営店・空港・EC", method: "北海道産生クリーム使用 — 手作り仕上げ", certifications: [], sweetnessLevel: 3, bitternessLevel: 2 },
  { brandName: "リンツ", name: "カカオ85% エクストラビター", category: "ダーク", origin: "エクアドル", cacaoPercentage: 85, flavorProfile: ["ビター", "スモーキー", "ベリー"], description: "カカオ85%の力強い味わい。エクアドル産アリバカカオのスモーキーな香りとベリーのような酸味が特徴。", imageUrl: null, price: "¥350", moodTags: ["集中", "ビター", "元気", "エナジー", "朝"], sceneTags: ["仕事", "読書", "集中", "コーヒーと"], pairingTags: ["コーヒー", "ウイスキー", "赤ワイン"], shape: "タブレット（板状）", ingredients: "カカオマス、ココアバター、砂糖", salesChannel: "百貨店・輸入食品店・EC", method: "コンチング製法 — スイス発祥の長時間練り上げ", certifications: ["レインフォレスト・アライアンス認証"], sweetnessLevel: 1, bitternessLevel: 5 },
  { brandName: "メリーチョコレート", name: "ストロベリーボンボン", category: "ボンボン", origin: "日本", cacaoPercentage: 28, flavorProfile: ["ストロベリー", "スイート", "フルーティー"], description: "フリーズドライいちごをホワイトチョコでコーティング。甘酸っぱいいちごの香りとチョコの甘さが幸せを運びます。", imageUrl: null, price: "¥600", moodTags: ["スイート", "ロマンティック", "お祝い", "癒し"], sceneTags: ["デート", "パーティー", "ギフト", "イベント"], pairingTags: ["シャンパン", "牛乳", "紅茶"], shape: "ボンボン（一粒）", ingredients: "ホワイトチョコレート、フリーズドライいちご、砂糖", salesChannel: "百貨店・直営店・EC", method: "自社工場一貫製造", certifications: [], sweetnessLevel: 5, bitternessLevel: 1 },
  { brandName: "ロイズ", name: "生チョコレート オーレ", category: "生チョコ", origin: "日本", cacaoPercentage: 40, flavorProfile: ["クリーミー", "なめらか", "ミルク"], description: "北海道産生クリームをたっぷり使用した、口の中でとろける生チョコレート。なめらかで濃厚な味わい。", imageUrl: null, price: "¥780", moodTags: ["癒し", "リラックス", "ご褒美", "贅沢", "夜"], sceneTags: ["一人", "ギフト", "お土産", "食後", "リラックス"], pairingTags: ["コーヒー", "紅茶", "牛乳", "ウイスキー"], shape: "キューブ（生チョコ）", ingredients: "チョコレート、生クリーム、洋酒、ココアパウダー", salesChannel: "直営店・空港・EC", method: "北海道産生クリーム使用 — 要冷蔵", certifications: [], sweetnessLevel: 4, bitternessLevel: 2 },
  { brandName: "明治", name: "カカオ99% チョコレート", category: "ダーク", origin: "ドミニカ共和国", cacaoPercentage: 99, flavorProfile: ["エクストラビター", "ウッディ", "スパイシー"], description: "カカオ99%のほぼ純粋なカカオの味わい。チョコレート上級者向けの究極のビター体験。", imageUrl: null, price: "¥300", moodTags: ["集中", "ビター", "冒険", "朝", "元気"], sceneTags: ["仕事", "集中", "一人"], pairingTags: ["コーヒー", "ウイスキー"], shape: "タブレット（板状）", ingredients: "カカオマス、ココアバター", salesChannel: "コンビニ・スーパー・ドラッグストア", method: "独自焙煎 — カカオ99%", certifications: [], sweetnessLevel: 1, bitternessLevel: 5 },
  { brandName: "ゴディバ", name: "マカダミアナッツチョコレート", category: "ナッツ", origin: "ベルギー", cacaoPercentage: 38, flavorProfile: ["ナッツ", "クリーミー", "香ばしい"], description: "丸ごとマカダミアナッツをミルクチョコで包んだ贅沢な一品。ナッツの食感とチョコの甘さが絶妙。", imageUrl: null, price: "¥700", moodTags: ["ご褒美", "贅沢", "元気", "エナジー"], sceneTags: ["お土産", "ギフト", "パーティー", "小腹"], pairingTags: ["コーヒー", "紅茶", "赤ワイン"], shape: "プラリネ（一粒）", ingredients: "ミルクチョコレート、マカダミアナッツ、砂糖、ココアバター", salesChannel: "百貨店・直営店・EC", method: "ベルギー伝統製法", certifications: ["UTZ認証"], sweetnessLevel: 4, bitternessLevel: 1 },
  { brandName: "ヴァローナ", name: "タンザニア シングルオリジン", category: "ダーク", origin: "タンザニア", cacaoPercentage: 75, flavorProfile: ["フルーティー", "シトラス", "スパイシー"], description: "タンザニア産カカオ100%のシングルオリジン。柑橘系の爽やかな酸味とスパイシーな余韻が楽しめます。", imageUrl: null, price: "¥1,200", moodTags: ["冒険", "シングルオリジン", "特別"], sceneTags: ["一人", "読書", "デート", "お酒と"], pairingTags: ["赤ワイン", "ウイスキー", "コーヒー"], shape: "タブレット（板状）", ingredients: "カカオマス、砂糖、ココアバター、バニラ", salesChannel: "EC・高級食料品店・百貨店", method: "シングルオリジン — 産地単一カカオ", certifications: ["フェアトレード認証"], sweetnessLevel: 2, bitternessLevel: 4 },
  { brandName: "リンツ", name: "ホワイトチョコレート バー", category: "ホワイト", origin: "スイス", cacaoPercentage: 28, flavorProfile: ["バニラ", "ミルキー", "スイート"], description: "スイス産ミルクをたっぷり使った、なめらかなホワイトチョコレート。バニラの豊かな香りが広がります。", imageUrl: null, price: "¥400", moodTags: ["スイート", "癒し", "朝"], sceneTags: ["パーティー", "シェア", "デート", "小腹"], pairingTags: ["牛乳", "紅茶", "シャンパン"], shape: "タブレット（板状）", ingredients: "砂糖、ココアバター、全粉乳、バニラ", salesChannel: "百貨店・輸入食品店・EC", method: "コンチング製法", certifications: [], sweetnessLevel: 5, bitternessLevel: 1 },
  { brandName: "ピエール・マルコリーニ", name: "プラリネ アソート", category: "プラリネ", origin: "ベルギー", cacaoPercentage: 45, flavorProfile: ["ヘーゼルナッツ", "キャラメル", "ビター"], description: "厳選されたヘーゼルナッツのプラリネを繊細なチョコで包んだアソート。ベルギーショコラティエの技が光る一品。", imageUrl: null, price: "¥2,500", moodTags: ["ご褒美", "贅沢", "ロマンティック", "特別", "お祝い"], sceneTags: ["デート", "ギフト", "お土産", "イベント"], pairingTags: ["シャンパン", "赤ワイン", "コーヒー", "紅茶"], shape: "プラリネ（アソート）", ingredients: "カカオマス、ヘーゼルナッツ、砂糖、ココアバター、生クリーム", salesChannel: "直営店・百貨店・EC", method: "Bean to Bar — 生産地から一貫製造", certifications: ["産地直接契約"], sweetnessLevel: 3, bitternessLevel: 3 },
  { brandName: "ジャン＝ポール・エヴァン", name: "塩キャラメルチョコレート", category: "キャラメル", origin: "フランス", cacaoPercentage: 42, flavorProfile: ["塩キャラメル", "バター", "ビタースイート"], description: "フランスの塩を使った塩キャラメルとダークチョコの組み合わせ。甘さと塩味の絶妙なバランスが癖になる。", imageUrl: null, price: "¥1,800", moodTags: ["ご褒美", "贅沢", "ユニーク", "スパイス", "冒険"], sceneTags: ["デート", "一人", "読書", "お酒と"], pairingTags: ["ウイスキー", "コーヒー", "赤ワイン"], shape: "ボンボン（一粒）", ingredients: "ダークチョコレート、キャラメル、バター、ゲランドの塩", salesChannel: "直営店・百貨店", method: "フランス伝統製法 — 素材の個性重視", certifications: [], sweetnessLevel: 3, bitternessLevel: 3 },
  { brandName: "ヴァローナ", name: "オレンジピール チョコレート", category: "フレーバー", origin: "フランス", cacaoPercentage: 55, flavorProfile: ["オレンジ", "ビター", "フルーティー"], description: "ほろ苦いオレンジピールをダークチョコでコーティング。柑橘の爽やかさとカカオの深みが調和。", imageUrl: null, price: "¥900", moodTags: ["元気", "エナジー", "リラックス", "朝"], sceneTags: ["仕事", "読書", "パーティー", "食後"], pairingTags: ["紅茶", "赤ワイン", "シャンパン"], shape: "スティック", ingredients: "ダークチョコレート、オレンジピール、砂糖", salesChannel: "EC・高級食料品店", method: "プロフェッショナル品質", certifications: [], sweetnessLevel: 3, bitternessLevel: 3 },
  { brandName: "ダンデライオン", name: "カカオニブ チョコレート", category: "ダーク", origin: "マダガスカル", cacaoPercentage: 70, flavorProfile: ["カカオニブ", "フルーティー", "クランチ"], description: "マダガスカル産カカオのフルーティーな味わいに、カリカリのカカオニブをトッピング。食感のコントラストが楽しい。", imageUrl: null, price: "¥1,500", moodTags: ["冒険", "シングルオリジン", "集中"], sceneTags: ["一人", "読書", "集中", "コーヒーと"], pairingTags: ["コーヒー", "ウイスキー"], shape: "タブレット（板状）", ingredients: "カカオマス、カカオニブ、砂糖", salesChannel: "直営店・EC", method: "Bean to Bar — 生産地から一貫製造", certifications: ["オーガニック栽培", "産地直接契約"], sweetnessLevel: 2, bitternessLevel: 4 },
  { brandName: "メゾンカカオ", name: "ラズベリー ガナッシュ", category: "ガナッシュ", origin: "日本", cacaoPercentage: 50, flavorProfile: ["ラズベリー", "クリーミー", "酸味"], description: "フレッシュなラズベリーとカカオの出会い。甘酸っぱさとチョコのコクが絶妙にマッチ。鎌倉生まれの上品な味。", imageUrl: null, price: "¥1,200", moodTags: ["ロマンティック", "特別", "癒し", "お祝い"], sceneTags: ["デート", "ギフト", "一人", "イベント"], pairingTags: ["シャンパン", "赤ワイン", "紅茶"], shape: "ガナッシュ（生チョコ）", ingredients: "チョコレート、生クリーム、ラズベリーピューレ、ココアバター", salesChannel: "直営店・EC", method: "アロマ生チョコレート製法 — 香り重視", certifications: [], sweetnessLevel: 3, bitternessLevel: 2 },
  { brandName: "カファレル", name: "ジャンドゥーヤ", category: "ジャンドゥーヤ", origin: "イタリア", cacaoPercentage: 30, flavorProfile: ["ヘーゼルナッツ", "スムース", "リッチ"], description: "イタリア・トリノの伝統菓子ジャンドゥーヤ。ピエモンテ産ヘーゼルナッツとチョコの完璧なハーモニー。", imageUrl: null, price: "¥650", moodTags: ["クラシック", "定番", "癒し", "夜"], sceneTags: ["お土産", "パーティー", "シェア", "食後"], pairingTags: ["コーヒー", "牛乳", "お茶"], shape: "三角形（ジャンドゥーヤ）", ingredients: "ヘーゼルナッツ、砂糖、カカオマス、ココアバター", salesChannel: "輸入食品店・百貨店・EC", method: "イタリア伝統製法 — 200年の歴史", certifications: [], sweetnessLevel: 4, bitternessLevel: 2 },
  { brandName: "ピエール・マルコリーニ", name: "アールグレイ チョコレート", category: "フレーバー", origin: "ベルギー", cacaoPercentage: 48, flavorProfile: ["アールグレイ", "ベルガモット", "フローラル"], description: "アールグレイ茶葉の繊細なベルガモットの香りをチョコに閉じ込めた一品。午後のティータイムに最適。", imageUrl: null, price: "¥800", moodTags: ["リラックス", "癒し", "特別", "夜"], sceneTags: ["読書", "一人", "デート", "リラックス"], pairingTags: ["紅茶", "お茶", "牛乳"], shape: "プラリネ（一粒）", ingredients: "ダークチョコレート、ガナッシュ、アールグレイ茶葉、ベルガモットオイル", salesChannel: "直営店・百貨店", method: "Bean to Bar — 生産地から一貫製造", certifications: ["産地直接契約"], sweetnessLevel: 3, bitternessLevel: 3 },
  { brandName: "ロッテ", name: "カカオ54% ガーナチョコ", category: "ミルク", origin: "ガーナ", cacaoPercentage: 54, flavorProfile: ["ミルク", "カカオ", "バランス"], description: "ガーナ産カカオをベースにしたバランスの良いチョコレート。日本人に最も愛されるスタンダードな味わい。", imageUrl: null, price: "¥200", moodTags: ["クラシック", "定番", "スイート", "朝", "元気"], sceneTags: ["仕事", "パーティー", "シェア", "小腹"], pairingTags: ["牛乳", "コーヒー", "お茶"], shape: "タブレット（板状）", ingredients: "砂糖、カカオマス、全粉乳、ココアバター、植物油脂", salesChannel: "コンビニ・スーパー・ドラッグストア", method: "ガーナ産カカオ100%", certifications: [], sweetnessLevel: 4, bitternessLevel: 2 },
  { brandName: "ダンデライオン", name: "ペルー カカオ65%", category: "ダーク", origin: "ペルー", cacaoPercentage: 65, flavorProfile: ["チェリー", "ブラウニー", "モルト"], description: "ペルー産カカオのチェリーのようなフルーティーさと、ブラウニーを思わせるリッチな風味が特徴。", imageUrl: null, price: "¥1,400", moodTags: ["冒険", "シングルオリジン", "リラックス", "夜"], sceneTags: ["一人", "読書", "お酒と"], pairingTags: ["赤ワイン", "ウイスキー", "コーヒー"], shape: "タブレット（板状）", ingredients: "カカオマス、砂糖", salesChannel: "直営店・EC", method: "Bean to Bar — 生産地から一貫製造", certifications: ["オーガニック栽培", "フェアトレード認証", "産地直接契約"], sweetnessLevel: 2, bitternessLevel: 3 },
  { brandName: "リンツ", name: "ヘーゼルナッツ プラリネバー", category: "ナッツ", origin: "スイス", cacaoPercentage: 33, flavorProfile: ["ヘーゼルナッツ", "ミルク", "クランチ"], description: "砕いたヘーゼルナッツをたっぷり練り込んだミルクチョコバー。ザクザクとした食感が楽しい。", imageUrl: null, price: "¥450", moodTags: ["元気", "エナジー", "スイート", "朝"], sceneTags: ["仕事", "パーティー", "シェア", "小腹"], pairingTags: ["コーヒー", "牛乳", "お茶"], shape: "バー（板状）", ingredients: "ミルクチョコレート、ヘーゼルナッツ、砂糖、ココアバター", salesChannel: "百貨店・輸入食品店・EC", method: "コンチング製法", certifications: ["レインフォレスト・アライアンス認証"], sweetnessLevel: 4, bitternessLevel: 1 },
];

async function seed() {
  await db.delete(duplicateReportsTable);
  await db.delete(reviewReportsTable);
  await db.delete(reviewsTable);
  await db.delete(productsTable);
  await db.delete(brandsTable);

  const insertedBrands = await db.insert(brandsTable).values(
    brands.map((b) => ({
      name: b.name,
      country: b.country,
      description: b.description,
      status: "approved" as const,
      source: "official" as const,
    }))
  ).returning();

  const brandMap = new Map<string, number>();
  for (const b of insertedBrands) {
    brandMap.set(b.name, b.id);
  }

  const productValues = products.map((p) => ({
    brandId: brandMap.get(p.brandName)!,
    name: p.name,
    category: p.category,
    origin: p.origin,
    cacaoPercentage: p.cacaoPercentage,
    flavorProfile: p.flavorProfile,
    description: p.description,
    imageUrl: p.imageUrl,
    price: p.price,
    moodTags: p.moodTags,
    sceneTags: p.sceneTags,
    pairingTags: p.pairingTags,
    shape: p.shape,
    ingredients: p.ingredients,
    salesChannel: p.salesChannel,
    method: p.method,
    certifications: p.certifications,
    sweetnessLevel: p.sweetnessLevel,
    bitternessLevel: p.bitternessLevel,
    status: "approved" as const,
    source: "official" as const,
  }));

  await db.insert(productsTable).values(productValues);
  console.log(`Seeded ${insertedBrands.length} brands and ${productValues.length} products.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
