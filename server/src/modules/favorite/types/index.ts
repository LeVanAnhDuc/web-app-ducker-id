// types
import type { Types } from "mongoose";
// constants
import type { FAVORITE_SORTS } from "../constants";

export interface UserFavoriteDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  webAppId: Types.ObjectId;
  createdAt: Date;
}

export type FavoriteSort = (typeof FAVORITE_SORTS)[keyof typeof FAVORITE_SORTS];
