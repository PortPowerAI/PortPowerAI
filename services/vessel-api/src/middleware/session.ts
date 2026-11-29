
import "dotenv/config";

import session from "express-session";
import connectPgSimple from "connect-pg-simple";

import { pool } from "../config/db.js";

const PgSession = connectPgSimple(session);

const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error(
    "SESSION_SECRET must contain at least 32 characters"
  );
}

export const sessionMiddleware = session({
  name: "portpower.sid",

  proxy: true,

  secret: sessionSecret,

  resave: false,
  saveUninitialized: false,

  store: new PgSession({
    pool,
    tableName: "user_sessions",
    // Production reuses the existing schema; deployment must not create tables.
    createTableIfMissing: process.env.NODE_ENV !== "production",
  }),

  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 8,
  },
});
