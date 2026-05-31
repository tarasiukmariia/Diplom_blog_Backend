import mongoose from 'mongoose';
import { applyBaseSchemaConfig } from "../utils/baseSchemaConfig";

export interface IGallery extends mongoose.Document {
  url: string;
  caption?: string | null;
  author?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new mongoose.Schema({
  url: { type: String, required: true },
  caption: { type: String },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

applyBaseSchemaConfig(gallerySchema);

const GalleryModel = mongoose.model('Gallery', gallerySchema);

export default GalleryModel;