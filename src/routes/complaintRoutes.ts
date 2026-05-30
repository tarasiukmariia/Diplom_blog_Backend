import { Router } from "express";
import ComplaintController from "../controllers/complaintController";
import { ComplaintService } from "../services/complaintService";
import { verifyAccessToken, requireRole } from "../middleware/authMiddleware";

/**
 * @swagger
 * tags:
 *   name: Complaints
 *   description: API for managing complaints
 */

const router = Router();
const complaintService = new ComplaintService();
const complaintController = new ComplaintController(complaintService);

/**
 * @swagger
 * /api/complaints:
 *   post:
 *     summary: Create a new complaint
 *     tags: [Complaints]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - post
 *               - type
 *             properties:
 *               post:
 *                 type: string
 *                 description: ID of the post the complaint is associated with
 *               type:
 *                 type: string
 *                 description: Type of the complaint
 *                 enum: ["inappropriateContent", "spam", "harassment", "other"]
 *               description:
 *                 type: string
 *                 description: Optional description of the complaint
 *     responses:
 *       201:
 *         description: Complaint created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Complaint'
 */

router.post(
  "/",
  verifyAccessToken,
  complaintController.createComplaint.bind(complaintController)
);

/**
 * @swagger
 * /api/complaints:
 *   get:
 *     summary: Get all complaints
 *     tags: [Complaints]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, reviewed]
 *         description: Filter complaints by status
 *       - in: query
 *         name: postSlug
 *         schema:
 *           type: string
 *         description: Filter complaints by the slug of the associated post
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Number of complaints per page
 *     responses:
 *       200:
 *         description: Successfully retrieved complaints
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetComplaintsResponse'
 */

router.get(
  "/",
  verifyAccessToken,
  requireRole(["admin"]),
  complaintController.getComplaints.bind(complaintController)
);

/**
 * @swagger
 * /api/complaints/{id}:
 *   patch:
 *     summary: Update the status of a complaint
 *     tags: [Complaints]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the complaint
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 description: New status of the complaint
 *                 enum: [pending, reviewed]
 *     responses:
 *       200:
 *         description: Successfully updated the complaint status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Complaint'
 */

router.patch(
  "/:id",
  verifyAccessToken,
  requireRole(["admin"]),
  complaintController.updateComplaintStatus.bind(complaintController)
);

/**
 * @swagger
 * /api/complaints/{id}:
 *   delete:
 *     summary: Delete a complaint
 *     tags: [Complaints]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the complaint
 *     responses:
 *       200:
 *         description: Complaint deleted successfully
 */

router.delete(
  "/:id",
  verifyAccessToken,
  requireRole(["admin"]),
  complaintController.deleteComplaint.bind(complaintController)
);

export default router;
