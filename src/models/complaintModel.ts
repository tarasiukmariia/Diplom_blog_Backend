import mongoose, { Schema, Document } from "mongoose";
import { applyBaseSchemaConfig } from "../utils/baseSchemaConfig";

export interface IComplaint extends Document {
  post: mongoose.Types.ObjectId;
  type: "inappropriate content" | "spam" | "harassment" | "other";
  description?: string;
  status: "pending" | "reviewed";
  createdAt: Date;
}

const complaintSchema: Schema = new Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true },
    type: {
      type: String,
      enum: ["inappropriateContent", "spam", "harassment", "other"],
      required: true,
    },
    description: { type: String },
    status: { type: String, enum: ["pending", "reviewed"], default: "pending" },
  },
  { timestamps: true }
);

applyBaseSchemaConfig(complaintSchema);

export default mongoose.model<IComplaint>("Complaint", complaintSchema);
