import type { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const userId = (req.session as Record<string, unknown>)?.userId;
  if (!userId || typeof userId !== "number") {
    res.status(401).json({ error: "ログインが必要です" });
    return;
  }
  req.userId = userId;
  next();
}
