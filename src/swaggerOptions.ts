import { OpenAPIV3 } from "openapi-types";

const options: OpenAPIV3.Document = {
  openapi: "3.0.0",
  info: {
    title: "Blog API",
    version: "1.0.0",
    description: "API documentation for the Blog application",
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Development server",
    },
  ],
  components: {
    schemas: {
      User: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "User ID",
          },
          username: {
            type: "string",
            description: "User's username",
          },
          email: {
            type: "string",
            description: "User's email",
          },
          password: {
            type: "string",
            description: "User's password",
          },
          role: {
            type: "string",
            description: "User's role",
            enum: ["admin", "writer", "reader"],
          },
        },
      },
      Post: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Post ID",
          },
          slug: {
            type: "string",
            description: "Unique slug for the post",
          },
          title: {
            type: "string",
            description: "Post title",
          },
          excerpt: {
            type: "string",
            description: "Short summary of the post",
          },
          authorUsername: {
            type: "string",
            description: "Username of the author",
          },
          authorEmail: {
            type: "string",
            description: "Email of the author",
          },
          date: {
            type: "string",
            format: "date-time",
            description: "Date the post was created",
          },
          imageUrl: {
            type: "string",
            description: "URL of the post's image",
          },
          content: {
            type: "string",
            description: "Full content of the post",
          },
          comments: {
            type: "array",
            items: {
              $ref: "#/components/schemas/Comment",
            },
            description: "List of comments associated with the post",
          },
        },
      },
      Comment: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Comment ID",
          },
          content: {
            type: "string",
            description: "Comment content",
          },
          author: {
            type: "string",
            description: "ID of the user who authored the comment",
          },
          post: {
            type: "string",
            description: "ID of the post the comment is associated with",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp when the comment was created",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp when the comment was last updated",
          },
        },
      },
      Gallery: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Gallery item ID",
          },
          url: {
            type: "string",
            description: "URL of the image",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp when the gallery item was created",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp when the gallery item was last updated",
          },
        },
      },
    },
  },
  paths: {},
};

const swaggerOptions = {
  definition: {
    ...options,
  },
  apis: ["./src/routes/*.ts"],
};

export default swaggerOptions;
