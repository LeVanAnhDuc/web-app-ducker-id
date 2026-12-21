// Test cho .opengrep/rules/ducker-server.yaml — `opengrep scan --test .opengrep/rules`.
// File mẫu, không được biên dịch hay chạy.
import jwt from "jsonwebtoken";
// ruleid: ducker-service-no-req-res
import type { Request } from "express";
// ruleid: ducker-service-no-req-res
import { Response, NextFunction } from "express";
// ok: ducker-service-no-req-res
import type { NextFunction as Next } from "express";

// ---- ducker-no-process-env
// ruleid: ducker-no-process-env
const port = process.env.APP_PORT;
// ok: ducker-no-process-env
const env = ENV.app.port;

// ---- ducker-no-mongoose-session
// ruleid: ducker-no-mongoose-session
await UserModel.findOne({ email }, null, { session });
// ruleid: ducker-no-mongoose-session
await UserModel.create([doc], { session: undefined });
// ruleid: ducker-no-mongoose-session
await UserModel.find({}).session(session);
// ok: ducker-no-mongoose-session
await UserModel.findOne({ email }, null, { lean: true });
// ok: ducker-no-mongoose-session
const ctx = { session: record };

// ---- ducker-no-plain-error
// ruleid: ducker-no-plain-error
throw new Error("user not found");
// ok: ducker-no-plain-error
throw new NotFoundError({ code: ERROR_CODES.NOT_FOUND, key: "user:errors.notFound" });

// ---- ducker-no-catch-next
async function handler(req: Request, res: Response, next: NextFunction) {
  // ruleid: ducker-no-catch-next
  try {
    await work();
  } catch (e) {
    next(e);
  }
  // ok: ducker-no-catch-next
  try {
    await work();
  } catch (e) {
    throw new ConflictError({ cause: e });
  }
  // ok: ducker-no-catch-next
  try {
    await work();
  } catch (error) {
    logFailed(error);
    throw error;
  }
}

// ---- ducker-jwt-verify-algorithms
// ruleid: ducker-jwt-verify-algorithms
jwt.verify(token, secret);
// ruleid: ducker-jwt-verify-algorithms
jwt.verify(token, secret, { issuer });
// ok: ducker-jwt-verify-algorithms
jwt.verify(token, secret, { algorithms: ["HS256"] });
// ok: ducker-jwt-verify-algorithms
jwt.verify(token, key, { algorithms: [SIGNING_ALGORITHM], issuer, audience });
// ok: ducker-jwt-verify-algorithms
await otpRepo.verify(email, otp);
