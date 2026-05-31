import mongoose, { Document, Schema } from "mongoose";
import { applyBaseSchemaConfig } from "../utils/baseSchemaConfig";

export interface ISubscription extends Document {
  reader: mongoose.Types.ObjectId;
  artist: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema(
  {
    reader: { type: Schema.Types.ObjectId, ref: "User", required: true },
    artist: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

subscriptionSchema.index({ reader: 1, artist: 1 }, { unique: true });

applyBaseSchemaConfig(subscriptionSchema);

export default mongoose.model<ISubscription>(
  "Subscription",
  subscriptionSchema
);
