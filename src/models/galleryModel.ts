import mongoose from 'mongoose';
import { applyBaseSchemaConfig } from "../utils/baseSchemaConfig";

export interface IGallery extends mongoose.Document {
  urls: string;
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new mongoose.Schema({
  urls: { type: String, required: true },
}, { timestamps: true });

applyBaseSchemaConfig(gallerySchema);

const GalleryModel = mongoose.model('Gallery', gallerySchema);

export default GalleryModel;