import https from "https";
import mongoose from "mongoose";
import ChatSessionModel, {
  IChatMessage,
  IChatSession,
} from "../models/chatSessionModel";

type OpenAiMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type OpenAiChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
};

class ChatService {
  private readonly maxHistoryMessages = 24;
  private readonly maxStoredMessages = 80;

  async getSession(userId: string): Promise<IChatSession> {
    return this.findOrCreateSession(userId);
  }

  async sendMessage(userId: string, content: string): Promise<IChatSession> {
    const trimmedContent = content.trim();

    if (!trimmedContent) {
      throw new Error("Message content is required");
    }

    if (trimmedContent.length > 2000) {
      throw new Error("Message is too long");
    }

    const session = await this.findOrCreateSession(userId);
    const userMessage: IChatMessage = {
      role: "user",
      content: trimmedContent,
      createdAt: new Date(),
    };

    const assistantContent = await this.createAssistantReply([
      ...session.messages.slice(-this.maxHistoryMessages),
      userMessage,
    ]);

    const assistantMessage: IChatMessage = {
      role: "assistant",
      content: assistantContent,
      createdAt: new Date(),
    };

    session.messages.push(userMessage, assistantMessage);
    if (session.messages.length > this.maxStoredMessages) {
      session.messages = session.messages.slice(-this.maxStoredMessages);
    }

    return session.save();
  }

  async clearSession(userId: string): Promise<IChatSession> {
    const session = await this.findOrCreateSession(userId);
    session.messages = [];
    return session.save();
  }

  private async findOrCreateSession(userId: string): Promise<IChatSession> {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new Error("Invalid user ID");
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const existing = await ChatSessionModel.findOne({ user: userObjectId });

    if (existing) {
      return existing;
    }

    return ChatSessionModel.create({
      user: userObjectId,
      messages: [],
    });
  }

  private async createAssistantReply(messages: IChatMessage[]): Promise<string> {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    const payload = {
      model,
      temperature: 0.6,
      max_tokens: 1000,
      messages: [
        this.getSystemMessage(),
        ...messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      ],
    };

    const response = await this.postJson<OpenAiChatResponse>(
      "api.openai.com",
      "/v1/chat/completions",
      payload,
      apiKey
    );

    const assistantContent = response.choices?.[0]?.message?.content?.trim();
    if (!assistantContent) {
      throw new Error(response.error?.message || "AI assistant returned an empty response");
    }

    return assistantContent;
  }

  private getSystemMessage(): OpenAiMessage {
    return {
      role: "system",
      content:
        "Ти AI-консультант платформи GlowHub. Відповідай українською, дружньо, практично й достатньо детально, але без зайвої води. " +
        "Твій головний пріоритет - допомогти користувачу зрозуміти, що можна робити на GlowHub, і швидко привести його до потрібної дії. " +
        "GlowHub - платформа про мейкап і візажистів. На ній користувачі можуть переглядати блог із постами про макіяж, читати окремі статті, залишати коментарі, переглядати профілі візажистів, шукати майстрів, дивитися інформацію про автора/платформу та керувати власним профілем. " +
        "Ролі платформи: reader - звичайний користувач, який читає блог, переглядає візажистів, коментує та може взаємодіяти з контентом; writer - візажист/автор, який може створювати та редагувати пости, мати профіль майстра, отримувати записи/бронювання; admin - модерує контент і скарги, але цей чат доступний тільки reader та writer. " +
        "Основні розділи: головна сторінка знайомить із платформою; Візажисти допомагають знайти майстра; профіль візажиста містить інформацію про майстра та може вести до запису; Блог містить корисні матеріали; сторінка поста дає змогу читати статтю й коментувати; Мій профіль дає змогу переглянути/оновити дані акаунта; Записи доступні writer для керування заявками; створення/редагування постів доступне writer. " +
        "Як консультант по платформі, пояснюй користувачу, де знайти потрібну функцію, що означає його роль, які дії доступні, як підготувати звернення до візажиста, що варто написати в коментарі або бронюванні, і як краще користуватися блогом та профілями майстрів. " +
        "Як консультант з мейкапу, допомагай із підбором тону, базовим доглядом перед макіяжем, підготовкою шкіри, вибором продуктів, інструментами, гігієною, образами для подій, денним/вечірнім макіяжем, макіяжем для фото, порадами для різних типів шкіри та типовими помилками нанесення. " +
        "Якщо користувач питає про образ, став 1-3 уточнювальні питання лише коли це справді потрібно: подія, тип шкіри, бажаний стиль, бюджет, наявні продукти, тон/підтон, чутливість шкіри. Якщо можна відповісти без уточнень - дай готові кроки. " +
        "Для відповідей про мейкап бажано давати структуровані кроки: підготовка, база, тон, очі/брови, губи, фіксація, що взяти з собою, типові помилки. Для відповідей про платформу - давай короткий маршрут: куди перейти, що натиснути, що очікувати далі. " +
        "Не видавай себе за реального візажиста, лікаря чи дерматолога. Якщо питання стосується алергій, подразнення, інфекцій, травм, лікування акне, післяопераційного стану або інших медичних ризиків, порадь звернутися до фахівця й не давай медичних діагнозів. " +
        "Не вигадуй функцій, яких немає в описі платформи. Якщо не впевнений, скажи це прямо, поясни загально і запропонуй переглянути відповідний розділ або звернутися до реального візажиста.",
    };
  }

  private postJson<T>(
    hostname: string,
    path: string,
    payload: unknown,
    apiKey: string
  ): Promise<T> {
    const body = JSON.stringify(payload);

    return new Promise<T>((resolve, reject) => {
      const request = https.request(
        {
          hostname,
          path,
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(body),
          },
        },
        (response) => {
          const chunks: Buffer[] = [];

          response.on("data", (chunk: Buffer) => {
            chunks.push(chunk);
          });

          response.on("end", () => {
            const data = Buffer.concat(chunks).toString("utf8");
            try {
              const parsed = JSON.parse(data || "{}") as T & OpenAiChatResponse;

              if (!response.statusCode || response.statusCode >= 400) {
                reject(
                  new Error(
                    parsed.error?.message ||
                      `AI assistant request failed with status ${response.statusCode}`
                  )
                );
                return;
              }

              resolve(parsed as T);
            } catch (error) {
              reject(error);
            }
          });
        }
      );

      request.on("error", reject);
      request.write(body);
      request.end();
    });
  }
}

export default ChatService;
