import mongoose, { Schema, Document } from "mongoose";
import { applyBaseSchemaConfig } from "../utils/baseSchemaConfig";

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  role: 'admin' | 'writer' | 'reader';
  bio?: string;
  avatar?: string;
  specializations?: string[];
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
  };
}

const userSchema: Schema = new Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['admin', 'writer', 'reader'],
    default: 'reader',
    required: true,
  },
  bio: { type: String },
  avatar: { type: String },
  specializations: [{ type: String }],
  socialLinks: {
    instagram: { type: String },
    facebook: { type: String },
    tiktok: { type: String },
  },
});

applyBaseSchemaConfig(userSchema);

export default mongoose.model<IUser>("User", userSchema);
