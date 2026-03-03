import GalleryModel, { IGallery } from "../models/galleryModel";

class GalleryService {
  async uploadImage(imageUrl: string): Promise<IGallery> {
    const gallery = new GalleryModel({ urls: imageUrl });
    return await gallery.save();
  }

  async getImages(): Promise<IGallery[]> {
    return GalleryModel.find();
  }
}

export default GalleryService;
