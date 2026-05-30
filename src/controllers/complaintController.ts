import { Request, Response } from "express";
import { ComplaintService } from "../services/complaintService";

class ComplaintController {
  constructor(private complaintService: ComplaintService) {}

  async createComplaint(req: Request, res: Response) {
    try {
      const { post, type, description } = req.body;
      const complaint = await this.complaintService.createComplaint({
        post,
        type,
        description,
      });
      res.status(201).json(complaint);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getComplaints(req: Request, res: Response) {
    try {
      const {
        status,
        page = 1,
        limit = 10,
        postSlug,
      } = req.query as {
        status?: "pending" | "reviewed";
        page?: string;
        limit?: string;
        postSlug?: string;
      };
      const complaints = await this.complaintService.getComplaints({
        status,
        page: Number(page),
        limit: Number(limit),
        postSlug,
      });
      res.status(200).json(complaints);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async updateComplaintStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const complaint = await this.complaintService.updateComplaintStatus(
        id,
        status
      );
      if (!complaint) {
        return res.status(404).json({ message: "Complaint not found" });
      }
      res.status(200).json(complaint);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async deleteComplaint(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await this.complaintService.deleteComplaint(id);
      if (!result) {
        return res.status(404).json({ message: "Complaint not found" });
      }
      res.status(200).json({ message: "Complaint deleted successfully" });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }
}

export default ComplaintController;
