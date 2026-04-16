import { Types } from "mongoose";

import { UserModel } from "../models/user.model";

export const userRepository = {
  create: (payload: Record<string, unknown>) => UserModel.create(payload),

  countAll: () =>
    UserModel.countDocuments({
      deletedAt: null,
    }),

  findById: (userId: string | Types.ObjectId) =>
    UserModel.findOne({
      _id: userId,
      deletedAt: null,
    }),

  findByEmail: (email: string) =>
    UserModel.findOne({
      email,
      deletedAt: null,
    }),

  findByIds: (userIds: Array<string | Types.ObjectId>) =>
    UserModel.find({
      _id: { $in: userIds },
      deletedAt: null,
    }),

  updateById: (userId: string | Types.ObjectId, payload: Record<string, unknown>) =>
    UserModel.findOneAndUpdate(
      {
        _id: userId,
        deletedAt: null,
      },
      {
        $set: payload,
      },
      {
        new: true,
      },
    ),
};
