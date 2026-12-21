// libs
import { Types } from "mongoose";
// types
import type { QueryFilter } from "mongoose";
import type {
  NotificationDocument,
  NotificationFilter
} from "@/modules/notification/types";
import type { PaginationOptions } from "@/types/common";
import type { NotificationRepository } from "../notification.repository";
// models
import NotificationModel from "@/models/notification";
// common
import { Repository } from "@/common/stereotypes";

@Repository()
export class MongoNotificationRepository implements NotificationRepository {
  async findByUser(
    filter: NotificationFilter,
    options: PaginationOptions
  ): Promise<{ data: NotificationDocument[]; total: number }> {
    const mongoFilter = this.toMongoFilter(filter);
    const [data, total] = await Promise.all([
      NotificationModel.find(mongoFilter)
        .skip(options.skip)
        .limit(options.limit)
        .sort(options.sort)
        .lean()
        .exec(),
      NotificationModel.countDocuments(mongoFilter).exec()
    ]);

    return { data: data as unknown as NotificationDocument[], total };
  }

  async countUnread(userId: string): Promise<number> {
    return NotificationModel.countDocuments({
      userId: new Types.ObjectId(userId),
      isRead: false
    }).exec();
  }

  async markRead(
    id: string,
    userId: string
  ): Promise<NotificationDocument | null> {
    const doc = await NotificationModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), userId: new Types.ObjectId(userId) },
      { $set: { isRead: true, readAt: new Date() } },
      { returnDocument: "after" }
    )
      .lean()
      .exec();

    return (doc as unknown as NotificationDocument) ?? null;
  }

  async markAllRead(userId: string): Promise<number> {
    const res = await NotificationModel.updateMany(
      { userId: new Types.ObjectId(userId), isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    ).exec();

    return res.modifiedCount;
  }

  private toMongoFilter(
    filter: NotificationFilter
  ): QueryFilter<NotificationDocument> {
    const mongo: QueryFilter<NotificationDocument> = {
      userId: new Types.ObjectId(filter.userId)
    };

    if (filter.isRead !== undefined) mongo.isRead = filter.isRead;
    if (filter.category !== undefined) mongo.category = filter.category;

    return mongo;
  }
}
