import { IUser } from '../models/User.js';
import DataLoader from 'dataloader';
import { User } from '../models/User.js';
import { Types } from 'mongoose';

export interface Context {
  user: IUser | null;
  loaders: {
    userLoader: DataLoader<Types.ObjectId, IUser | null>;
  };
}

// Batch function for loading users
const batchUsers = async (userIds: readonly Types.ObjectId[]): Promise<(IUser | null)[]> => {
  const users = await User.find({ _id: { $in: userIds } });

  // Create a map for quick lookup
  const userMap = new Map<string, IUser>();
  users.forEach((user) => {
    userMap.set(user._id.toString(), user);
  });

  // Return users in the same order as requested IDs
  return userIds.map((id) => userMap.get(id.toString()) || null);
};

export const createLoaders = () => ({
  userLoader: new DataLoader<Types.ObjectId, IUser | null>(batchUsers),
});
