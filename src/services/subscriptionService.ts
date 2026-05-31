import mongoose from "mongoose";
import SubscriptionModel, { ISubscription } from "../models/subscriptionModel";
import UserModel, { IUser } from "../models/userModel";

class SubscriptionService {
  async findArtist(artistId: string): Promise<IUser | null> {
    if (!mongoose.Types.ObjectId.isValid(artistId)) return null;

    return UserModel.findOne({ _id: artistId, role: "writer" });
  }

  async subscribe(readerId: string, artistId: string): Promise<ISubscription> {
    const existing = await SubscriptionModel.findOne({
      reader: readerId,
      artist: artistId,
    });

    if (existing) return existing;

    return SubscriptionModel.create({
      reader: readerId,
      artist: artistId,
    });
  }

  async unsubscribe(readerId: string, artistId: string): Promise<void> {
    await SubscriptionModel.deleteOne({
      reader: readerId,
      artist: artistId,
    });
  }

  async isSubscribed(readerId: string, artistId: string): Promise<boolean> {
    const subscription = await SubscriptionModel.exists({
      reader: readerId,
      artist: artistId,
    });

    return !!subscription;
  }

  async getSubscriptionsForReader(readerId: string): Promise<ISubscription[]> {
    return SubscriptionModel.find({ reader: readerId })
      .populate("artist", "id username avatar bio specializations role")
      .sort({ createdAt: -1 });
  }

  async getSubscribersForArtist(artistId: string): Promise<IUser[]> {
    const subscriptions = await SubscriptionModel.find({ artist: artistId })
      .populate<{ reader: IUser }>("reader", "id username email role")
      .exec();

    return subscriptions
      .map((subscription) => subscription.reader)
      .filter((reader) => reader?.email);
  }
}

export default SubscriptionService;
