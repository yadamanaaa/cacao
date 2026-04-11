import { Router, type IRouter, type Request, type Response } from "express";
import { db, usersTable, passwordResetTokensTable } from "@workspace/db";
import { eq, and, isNull, gt } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { hashPassword, verifyPassword } from "../lib/password";
import { sendPasswordResetEmail } from "../lib/mailer";

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

const router: IRouter = Router();

const AGE_GROUPS = ["10代", "20代", "30代", "40代以上", "50代以上"];
const GENDERS = ["女性", "男性", "その他", "回答しない"];

router.post("/auth/register", async (req: Request, res: Response): Promise<void> => {
  const { email, password, nickname, ageGroup, gender,
    chocoFrequency, chocoScenes, flavorPreferences, avgPurchasePrice, favoriteBrands
  } = req.body;

  if (!email || !password || !nickname || !ageGroup || !gender) {
    res.status(400).json({ error: "メールアドレス、パスワード、ニックネーム、年代、性別は必須です" });
    return;
  }

  if (!/^[a-zA-Z0-9]{6,}$/.test(password)) {
    res.status(400).json({ error: "パスワードは6文字以上の英数字で設定してください" });
    return;
  }

  if (!AGE_GROUPS.includes(ageGroup)) {
    res.status(400).json({ error: "無効な年代です" });
    return;
  }
  if (!GENDERS.includes(gender)) {
    res.status(400).json({ error: "無効な性別です" });
    return;
  }

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(409).json({ error: "このメールアドレスは既に登録されています" });
    return;
  }

  const passwordHash = await hashPassword(password);

  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash,
    nickname,
    ageGroup,
    gender,
    chocoFrequency: chocoFrequency || null,
    chocoScenes: chocoScenes || [],
    flavorPreferences: flavorPreferences || [],
    avgPurchasePrice: avgPurchasePrice || null,
    favoriteBrands: favoriteBrands || null,
  }).returning();

  req.session.userId = user.id;

  const { passwordHash: _, ...safeUser } = user;
  res.status(201).json(safeUser);
});

router.post("/auth/login", async (req: Request, res: Response): Promise<void> => {
  const { email, password, rememberMe } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: "メールアドレスとパスワードを入力してください" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "メールアドレスまたはパスワードが正しくありません" });
    return;
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "メールアドレスまたはパスワードが正しくありません" });
    return;
  }

  if (rememberMe) {
    req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
  }

  req.session.userId = user.id;

  const { passwordHash: _, ...safeUser } = user;
  res.json(safeUser);
});

router.post("/auth/logout", (req: Request, res: Response): void => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: "ログアウトに失敗しました" });
      return;
    }
    res.clearCookie("cacaolog.sid");
    res.json({ success: true });
  });
});

router.get("/auth/me", async (req: Request, res: Response): Promise<void> => {
  const userId = req.session?.userId;
  if (!userId) {
    res.status(401).json({ error: "ログインが必要です" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(401).json({ error: "ユーザーが見つかりません" });
    return;
  }

  const { passwordHash: _, ...safeUser } = user;
  res.json(safeUser);
});

router.patch("/auth/profile", async (req: Request, res: Response): Promise<void> => {
  const userId = req.session?.userId;
  if (!userId) {
    res.status(401).json({ error: "ログインが必要です" });
    return;
  }

  const allowedFields: Record<string, boolean> = {
    nickname: true, ageGroup: true, gender: true,
    chocoFrequency: true, chocoScenes: true, flavorPreferences: true,
    avgPurchasePrice: true, favoriteBrands: true,
  };

  const updates: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(req.body)) {
    if (allowedFields[key]) {
      updates[key] = value;
    }
  }

  if (req.body.password) {
    if (!/^[a-zA-Z0-9]{6,}$/.test(req.body.password)) {
      res.status(400).json({ error: "パスワードは6文字以上の英数字で設定してください" });
      return;
    }
    updates.passwordHash = await hashPassword(req.body.password);
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "更新する項目がありません" });
    return;
  }

  updates.updatedAt = new Date();

  const [user] = await db.update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, userId))
    .returning();

  const { passwordHash: _, ...safeUser } = user;
  res.json(safeUser);
});

router.post("/auth/forgot-password", async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: "メールアドレスを入力してください" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.json({ message: "登録されたメールアドレスの場合、リセットリンクを送信しました" });
    return;
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await db.insert(passwordResetTokensTable).values({
    userId: user.id,
    token,
    expiresAt,
  });

  const baseUrl = process.env.APP_URL || `https://${process.env.REPLIT_DEV_DOMAIN || "localhost"}`;
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;

  try {
    await sendPasswordResetEmail(email, resetUrl);
  } catch (err) {
    console.error("Failed to send password reset email:", err);
    res.status(500).json({ error: "メール送信に失敗しました。しばらくしてから再度お試しください" });
    return;
  }

  res.json({ message: "登録されたメールアドレスの場合、リセットリンクを送信しました" });
});

router.post("/auth/reset-password", async (req: Request, res: Response): Promise<void> => {
  const { token, password } = req.body;

  if (!token || !password) {
    res.status(400).json({ error: "トークンと新しいパスワードが必要です" });
    return;
  }

  if (!/^[a-zA-Z0-9]{6,}$/.test(password)) {
    res.status(400).json({ error: "パスワードは6文字以上の英数字で設定してください" });
    return;
  }

  const [resetToken] = await db
    .select()
    .from(passwordResetTokensTable)
    .where(
      and(
        eq(passwordResetTokensTable.token, token),
        isNull(passwordResetTokensTable.usedAt),
        gt(passwordResetTokensTable.expiresAt, new Date())
      )
    );

  if (!resetToken) {
    res.status(400).json({ error: "リセットリンクが無効または期限切れです。もう一度やり直してください" });
    return;
  }

  const newHash = await hashPassword(password);

  await db.update(usersTable)
    .set({ passwordHash: newHash, updatedAt: new Date() })
    .where(eq(usersTable.id, resetToken.userId));

  await db.update(passwordResetTokensTable)
    .set({ usedAt: new Date() })
    .where(eq(passwordResetTokensTable.id, resetToken.id));

  res.json({ message: "パスワードを再設定しました。新しいパスワードでログインしてください" });
});

export default router;
