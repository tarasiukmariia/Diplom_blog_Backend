import UserModel, { IUser } from "../models/userModel";

const PUBLIC_ARTIST_FIELDS = "id username bio avatar specializations socialLinks role";

class ArtistService {
  async getArtists(): Promise<IUser[]> {
    return UserModel.find({ role: "writer" }).select(PUBLIC_ARTIST_FIELDS);
  }

  async getArtistById(id: string): Promise<IUser | null> {
    return UserModel.findOne({ _id: id, role: "writer" }).select(PUBLIC_ARTIST_FIELDS);
  }

  async updateArtistProfile(
    id: string,
    data: Partial<Pick<IUser, "bio" | "avatar" | "specializations" | "socialLinks">>
  ): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(id, { $set: data }, { new: true }).select(PUBLIC_ARTIST_FIELDS);
  }
}

export default ArtistService;
