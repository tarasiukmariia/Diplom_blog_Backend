import User from "../models/userModel";

export class UserService {
  async findUser(userId: string) {
    return await User.findById(userId);
  }

  async updateUser(
    userId: string,
    updateData: Partial<{
      username: string;
      email: string;
      password: string;
      role: "admin" | "writer" | "reader";
      avatar: string;
    }>
  ) {
    const safeUpdateData = { ...updateData };
    delete safeUpdateData.role;
    delete safeUpdateData.password;

    return await User.findByIdAndUpdate(userId, safeUpdateData, { new: true });
  }

  async updateAvatar(userId: string, avatar: string) {
    return await User.findByIdAndUpdate(
      userId,
      { $set: { avatar } },
      { new: true }
    );
  }

  async removeUser(userId: string) {
    return await User.findByIdAndDelete(userId);
  }
}
