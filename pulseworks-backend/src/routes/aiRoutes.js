import { rateLimit } from "express-rate-limit";
import { Router } from "express";
import { createAiController } from "../controllers/aiController.js";
import { createAuthMiddleware } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validateBody } from "../middleware/validate.js";
import { env } from "../config/env.js";
import { chatSchema, summarizeTaskSchema } from "../schemas/aiSchemas.js";

/**
 * Per-IP rate limiter for the AI proxy endpoints.
 * Default: 20 requests per 15-minute window.
 */
const aiLimiter = rateLimit({
  windowMs: env.aiRateLimit.windowMs,
  max:      env.aiRateLimit.max,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) =>
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ??
    req.socket?.remoteAddress ??
    "unknown",
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `Too many AI requests. You may make ${env.aiRateLimit.max} requests per ${Math.round(env.aiRateLimit.windowMs / 60000)} minutes.`,
      },
    });
  },
});

export function createAiRouter({ UserModel, jwtSecret } = {}) {
  const router       = Router();
  const authenticate = createAuthMiddleware(UserModel, jwtSecret);
  const controller   = createAiController();

  // All AI routes require authentication and are rate-limited.
  router.use(authenticate, requireRole(["admin", "member"]), aiLimiter);

  /**
   * POST /api/ai/summarize
   * Body: { title, description, priority?, status?, assignee?, dueDate?, tags? }
   * Returns: { success: true, data: { summary: string } }
   */
  router.post("/summarize", validateBody(summarizeTaskSchema), controller.summarizeTask);

  /**
   * POST /api/ai/chat
   * Body: { messages: Array<{ role: 'user'|'assistant', content: string }> }
   * Returns: { success: true, data: { message: { role: 'assistant', content: string } } }
   */
  router.post("/chat", validateBody(chatSchema), controller.chat);

  return router;
}
