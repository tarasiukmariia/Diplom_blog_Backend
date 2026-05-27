import Post, { IPost } from "../models/postModel";
import User from "../models/userModel";

interface GetPostsOptions {
  search: string;
  author: string;
  sort: string;
  page: number;
  limit: number;
}

export class PostService {
  async createPost(data: Partial<IPost>): Promise<IPost> {
    const post = new Post(data);
    return await post.save();
  }

  async getPosts({
    search,
    author,
    sort,
    page,
    limit,
  }: GetPostsOptions): Promise<{ posts: IPost[]; total: number }> {
    const query: any = {};
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }
    if (author) {
      const matchingUsers = await User.find({
        $or: [
          { username: { $regex: author, $options: "i" } },
          { email: { $regex: author, $options: "i" } },
        ],
      }).select("_id");

      query.author = { $in: matchingUsers.map((user) => user._id) };
    }

    const sortOptions: any = {
      "date-desc": { date: -1 },
      "date-asc": { date: 1 },
      "title-asc": { title: 1 },
      "title-desc": { title: -1 },
    };

    const posts = await Post.find(query)
      .select("-comments")
      .sort(sortOptions[sort] || sortOptions["date-desc"])
      .skip((page - 1) * limit)
      .limit(limit)
      .populate({
        path: "author",
        select: "username email",
      });

    const total = await Post.countDocuments(query);

    return { posts, total };
  }

  async getPost(slug: string): Promise<IPost | null> {
    return await Post.findOne({ slug })
      .populate({
        path: "comments",
        populate: {
          path: "author",
          select: "username",
        },
      })
      .populate({
        path: "author",
        select: "username email",
      })
      .exec();
  }

  async updatePost(slug: string, data: Partial<IPost>): Promise<IPost | null> {
    return await Post.findOneAndUpdate({ slug }, data, { new: true }).populate(
      "comments"
    );
  }

  async deletePost(slug: string): Promise<boolean> {
    const result = await Post.deleteOne({ slug }).populate("comments");
    return result.deletedCount > 0;
  }

  async getRelatedPosts(currentPostId: string): Promise<any[]> {
    const posts = await Post.find({ _id: { $ne: currentPostId } })
      .sort({ createdAt: -1 })
      .limit(3)
      .populate({
        path: "author",
        select: "username email",
      });
    return posts;
  }
}
