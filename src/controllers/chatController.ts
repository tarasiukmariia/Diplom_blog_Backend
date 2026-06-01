import { Request, Response } from "express";
import ChatService from "../services/chatService";

class ChatController {
  constructor(private chatService: ChatService) {}

  async getChat(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string };
      const session = await this.chatService.getSession(userJwt.id!);

      res.status(200).json(session);
    } catch (error) {
      this.handleError(error, res);
    }
  }

  async sendMessage(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string };
      const { content } = req.body;

      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({ message: "content is required" });
      }

      const session = await this.chatService.sendMessage(userJwt.id!, content);
      const assistantMessage = [...session.messages]
        .reverse()
        .find((message) => message.role === "assistant");

      res.status(201).json({
        message: assistantMessage,
        messages: session.messages,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  }

  async clearChat(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string };
      const session = await this.chatService.clearSession(userJwt.id!);

      res.status(200).json(session);
    } catch (error) {
      this.handleError(error, res);
    }
  }

  private handleError(error: unknown, res: Response) {
    if (!(error instanceof Error)) {
      return res.status(500).json({ message: "An unknown error occurred" });
    }

    if (
      error.message === "Message content is required" ||
      error.message === "Message is too long" ||
      error.message === "Invalid user ID"
    ) {
      return res.status(400).json({ message: error.message });
    }

    if (error.message === "OPENAI_API_KEY is not configured") {
      return res.status(503).json({
        message: "AI assistant is not configured yet",
      });
    }

    return res.status(500).json({ message: error.message });
  }
}

export default ChatController;
