import mongoose, { Schema, Document } from "mongoose";
import { applyBaseSchemaConfig } from "../utils/baseSchemaConfig";

export type PostStatus = "pending" | "approved" | "rejected";

export interface IPost extends Document {
  slug: string;
  title: string;
  excerpt: string;
  date: Date;
  imageUrl?: string;
  content: string;
  comments: mongoose.Types.ObjectId[];
  author: mongoose.Types.ObjectId;
  status: PostStatus;
  subscribersNotifiedAt?: Date;
}

const postSchema: Schema = new Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  excerpt: { type: String, required: true },
  date: { type: Date, default: Date.now, required: true },
  imageUrl: { type: String, required: true },
  content: { type: String, required: true },
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Comment" }],
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
    required: true,
  },
  subscribersNotifiedAt: { type: Date },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

applyBaseSchemaConfig(postSchema);

export default mongoose.model<IPost>("Post", postSchema);
