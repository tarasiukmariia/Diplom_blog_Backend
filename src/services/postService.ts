import Post, { IPost, PostStatus } from "../models/postModel";

interface GetPostsOptions {
  search: string;
  authorId: string;
  authorIds: string[];
  sort: string;
  page: number;
  limit: number;
}

interface GetModerationPostsOptions {
  status?: PostStatus;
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
    authorId,
    authorIds,
    sort,
    page,
    limit,
  }: GetPostsOptions): Promise<{ posts: IPost[]; total: number }> {
    const query: any = { status: "approved" };
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }
    if (authorId) {
      query.author = authorId;
    } else if (authorIds.length > 0) {
      query.author = { $in: authorIds };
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
          select: "username avatar",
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
    const posts = await Post.find({ _id: { $ne: currentPostId }, status: "approved" })
      .sort({ createdAt: -1 })
      .limit(3)
      .populate({
        path: "author",
        select: "username email",
      });
    return posts;
  }

  async getPostsForModeration({
    status = "pending",
    page,
    limit,
  }: GetModerationPostsOptions): Promise<{ posts: IPost[]; total: number }> {
    const query = status ? { status } : {};
    const posts = await Post.find(query)
      .select("-comments")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate({
        path: "author",
        select: "username email",
      });

    const total = await Post.countDocuments(query);

    return { posts, total };
  }

  async updatePostStatus(slug: string, status: PostStatus): Promise<IPost | null> {
    return Post.findOneAndUpdate({ slug }, { $set: { status } }, { new: true })
      .populate({
        path: "author",
        select: "username email",
      })
      .exec();
  }

  async markSubscribersNotified(slug: string): Promise<void> {
    await Post.updateOne(
      { slug, subscribersNotifiedAt: { $exists: false } },
      { $set: { subscribersNotifiedAt: new Date() } }
    );
  }
}
