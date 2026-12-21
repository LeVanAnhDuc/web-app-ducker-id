// types
import type { Types } from "mongoose";

export interface OAuthConsentDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  webAppId: Types.ObjectId;
  scopes: string[];
  scopeSetHash: string;
  consentedAt: Date;
  revokedAt: Date | null;
}
