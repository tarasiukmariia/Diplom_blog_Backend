import GalleryModel, { IGallery } from "../models/galleryModel";

class GalleryService {
  async uploadImage(imageUrl: string, authorId?: string, caption?: string): Promise<IGallery> {
    const gallery = new GalleryModel({ url: imageUrl, author: authorId, caption });
    return await gallery.save();
  }

  async getImages(authorId?: string): Promise<IGallery[]> {
    const filter = authorId ? { author: authorId } : {};
    return GalleryModel.find(filter).populate("author", "username").sort({ createdAt: -1 });
  }

  async findImageById(id: string): Promise<IGallery | null> {
    return GalleryModel.findById(id);
  }

  async deleteImage(id: string): Promise<void> {
    await GalleryModel.findByIdAndDelete(id);
  }
}

export default GalleryService;
