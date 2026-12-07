import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const header = req.get("authorization") || "";
  const bearer = /^Bearer ([^\s]+)$/i.exec(header);
  if (!bearer) {
    return res.status(401).json({ error: "Autentificare necesară" });
  }

  try {
    const payload = jwt.verify(bearer[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (!Number.isSafeInteger(payload.sub) || payload.sub <= 0 ||
        typeof payload.exp !== "number") {
      return res.status(401).json({ error: "Token invalid sau expirat" });
    }

    req.user = { id: payload.sub, email: payload.email };
  } catch {
    return res.status(401).json({ error: "Token invalid sau expirat" });
  }

  next();
}
