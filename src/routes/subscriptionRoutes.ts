import { Router } from "express";
import { requireRole, verifyAccessToken } from "../middleware/authMiddleware";
import SubscriptionController from "../controllers/subscriptionController";
import SubscriptionService from "../services/subscriptionService";

const router = Router();
const subscriptionService = new SubscriptionService();
const subscriptionController = new SubscriptionController(subscriptionService);

/**
 * @swagger
 * /api/subscriptions/me:
 *   get:
 *     summary: Get current reader subscriptions
 *     tags: [Subscriptions]
 *     responses:
 *       200:
 *         description: Successfully retrieved subscriptions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Subscription'
 */
router.get(
  "/me",
  verifyAccessToken,
  requireRole(["reader"]),
  subscriptionController.getMySubscriptions.bind(subscriptionController)
);

/**
 * @swagger
 * /api/subscriptions/{artistId}/me:
 *   get:
 *     summary: Get current reader subscription status for artist
 *     tags: [Subscriptions]
 *     parameters:
 *       - in: path
 *         name: artistId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successfully retrieved subscription status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubscriptionStatusResponse'
 */
router.get(
  "/:artistId/me",
  verifyAccessToken,
  requireRole(["reader"]),
  subscriptionController.getMySubscriptionStatus.bind(subscriptionController)
);

/**
 * @swagger
 * /api/subscriptions/{artistId}:
 *   post:
 *     summary: Subscribe to artist post notifications
 *     tags: [Subscriptions]
 *     parameters:
 *       - in: path
 *         name: artistId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Successfully subscribed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubscriptionStatusResponse'
 */
router.post(
  "/:artistId",
  verifyAccessToken,
  requireRole(["reader"]),
  subscriptionController.subscribe.bind(subscriptionController)
);

/**
 * @swagger
 * /api/subscriptions/{artistId}:
 *   delete:
 *     summary: Unsubscribe from artist post notifications
 *     tags: [Subscriptions]
 *     parameters:
 *       - in: path
 *         name: artistId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successfully unsubscribed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubscriptionStatusResponse'
 */
router.delete(
  "/:artistId",
  verifyAccessToken,
  requireRole(["reader"]),
  subscriptionController.unsubscribe.bind(subscriptionController)
);

export default router;
