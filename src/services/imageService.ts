import { Readable } from "stream";
import cloudinary from "cloudinary";

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export class ImageService {
  async uploadImageFromBuffer(buffer: Buffer, filename: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const baseName = filename.replace(/\.[^.]+$/, "");
      const uniqueId = `${baseName}_${Date.now()}`;
      const stream = cloudinary.v2.uploader.upload_stream({
        folder: "blog_images",
        public_id: uniqueId,
      }, (error, result) => {
        if (error) {
          return reject(new Error(`Failed to upload image: ${error.message}`));
        }
        resolve(result?.secure_url || "");
      });

      const readableStream = new Readable();
      readableStream.push(buffer);
      readableStream.push(null);
      readableStream.pipe(stream);
    });
  }

  async deleteImage(publicId: string): Promise<void> {
    try {
      await cloudinary.v2.uploader.destroy(publicId);
    } catch (error) {
      throw new Error('Failed to delete image');
    }
  }
}
