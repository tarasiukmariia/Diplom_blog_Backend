import Complaint, { IComplaint } from "../models/complaintModel";
import Post from "../models/postModel";

interface GetComplaintsOptions {
  status?: "pending" | "reviewed";
  page: number;
  limit: number;
}

export class ComplaintService {
  async createComplaint(data: Partial<IComplaint>): Promise<IComplaint> {
    const complaint = new Complaint(data);
    return await complaint.save();
  }

  async getComplaints({ status, page, limit, postSlug }: GetComplaintsOptions & { postSlug?: string }): Promise<{ complaints: IComplaint[]; total: number }> {
    const query: any = {};
    if (status) query.status = status;

    if (postSlug) {
      const matchingPosts = await Post.find({
        slug: { $regex: postSlug, $options: "i" },
      }).select("_id");

      query.post = { $in: matchingPosts.map((post) => post._id) };
    }

    const complaints = await Complaint.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate({ path: "post", select: "title slug" });

    const total = await Complaint.countDocuments(query);

    return { complaints, total };
  }

  async updateComplaintStatus(id: string, status: "pending" | "reviewed"): Promise<IComplaint | null> {
    return await Complaint.findByIdAndUpdate(id, { status }, { new: true });
  }

  async deleteComplaint(id: string): Promise<boolean> {
    const result = await Complaint.findByIdAndDelete(id);
    return !!result;
  }

  async deleteComplaintsByPostId(postId: string): Promise<void> {
    await Complaint.deleteMany({ post: postId });
  }
}
