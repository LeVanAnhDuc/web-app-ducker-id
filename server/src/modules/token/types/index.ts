// types
import type { Types } from "mongoose";

export interface RefreshTokenDocument {
  _id: Types.ObjectId;
  authId: Types.ObjectId;
  webAppId: Types.ObjectId | null;
  tokenHash: string;
  isRevoked: boolean;
  revokedAt: Date | null;
  expiresAt: Date;
  ip: string;
  createdAt: Date;
}

export interface CreateRefreshTokenData {
  authId: Types.ObjectId | string;
  webAppId?: Types.ObjectId | string | null;
  tokenHash: string;
  expiresAt: Date;
  ip: string;
}
