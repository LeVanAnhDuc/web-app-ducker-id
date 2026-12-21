// types
import type { Types } from "mongoose";

export interface UserAppUsageDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  webAppId: Types.ObjectId;
  lastUsedAt: Date;
  useCount: number;
  hiddenAt: Date | null;
  createdAt: Date;
}

export interface RecentAppUsage {
  id: string;
  webAppId: string;
  lastUsedAt: Date;
  useCount: number;
}
