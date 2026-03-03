import mongoose from 'mongoose';

export interface IGallery extends mongoose.Document {
  urls: string;
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new mongoose.Schema({
  urls: { type: String, required: true },
}, { timestamps: true });

const GalleryModel = mongoose.model('Gallery', gallerySchema);

export default GalleryModel;