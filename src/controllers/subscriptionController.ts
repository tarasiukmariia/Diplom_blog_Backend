import { Request, Response } from "express";
import SubscriptionService from "../services/subscriptionService";

class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  async subscribe(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string; role?: string };
      const { artistId } = req.params;

      if (!userJwt?.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (userJwt.id === artistId) {
        return res.status(400).json({ message: "Cannot subscribe to yourself" });
      }

      const artist = await this.subscriptionService.findArtist(artistId);
      if (!artist) {
        return res.status(404).json({ message: "Artist not found" });
      }

      const subscription = await this.subscriptionService.subscribe(
        userJwt.id,
        artistId
      );

      res.status(201).json({ subscribed: true, subscription });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async unsubscribe(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string };
      const { artistId } = req.params;

      if (!userJwt?.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      await this.subscriptionService.unsubscribe(userJwt.id, artistId);
      res.status(200).json({ subscribed: false });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getMySubscriptions(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string };

      if (!userJwt?.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const subscriptions =
        await this.subscriptionService.getSubscriptionsForReader(userJwt.id);

      res.status(200).json(subscriptions);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getMySubscriptionStatus(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string };
      const { artistId } = req.params;

      if (!userJwt?.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const subscribed = await this.subscriptionService.isSubscribed(
        userJwt.id,
        artistId
      );

      res.status(200).json({ subscribed });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }
}

export default SubscriptionController;
