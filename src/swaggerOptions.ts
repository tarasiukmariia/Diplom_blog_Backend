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
          role: {
            type: "string",
            description: "User's role",
            enum: ["admin", "writer", "reader"],
          },
          bio: {
            type: "string",
            description: "User profile bio",
          },
          avatar: {
            type: "string",
            description: "User avatar URL",
          },
          specializations: {
            type: "array",
            items: {
              type: "string",
            },
            description: "Artist specializations",
          },
          socialLinks: {
            type: "object",
            properties: {
              instagram: {
                type: "string",
              },
              facebook: {
                type: "string",
              },
              tiktok: {
                type: "string",
              },
            },
            description: "Public social links",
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
          status: {
            type: "string",
            enum: ["pending", "approved", "rejected"],
            description: "Moderation status of the post",
          },
          comments: {
            type: "array",
            items: {
              $ref: "#/components/schemas/Comment",
            },
            description: "List of comments associated with the post",
          },
          author: {
            $ref: "#/components/schemas/User",
            description: "Details of the user who authored the post",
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
            type: "object",
            description: "ID of the user who authored the comment",
            properties: {
              id: {
                type: "string",
                description: "User ID",
              },
              username: {
                type: "string",
                description: "Username of the author",
              },
              avatar: {
                type: "string",
                description: "Avatar URL of the author",
              },
            },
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
          caption: {
            type: "string",
            description: "Optional image caption",
          },
          author: {
            type: "object",
            properties: {
              id: {
                type: "string",
                description: "Author user ID",
              },
              username: {
                type: "string",
                description: "Author username",
              },
            },
            description: "Gallery image author",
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
      RegisterRequest: {
        type: "object",
        properties: {
          username: {
            type: "string",
            description: "The username for the new user",
          },
          email: {
            type: "string",
            description: "The email for the new user",
          },
          password: {
            type: "string",
            description: "The password for the new user",
          },
          role: {
            type: "string",
            description: "The role for the new user",
            enum: ["writer", "reader"],
          },
        },
        required: ["username", "email", "password", "role"],
      },
      UpdateArtistProfileRequest: {
        type: "object",
        properties: {
          bio: {
            type: "string",
          },
          avatar: {
            type: "string",
          },
          specializations: {
            type: "array",
            items: {
              type: "string",
            },
          },
          socialLinks: {
            type: "object",
            properties: {
              instagram: {
                type: "string",
              },
              facebook: {
                type: "string",
              },
              tiktok: {
                type: "string",
              },
            },
          },
        },
      },
      Booking: {
        type: "object",
        properties: {
          id: {
            type: "string",
          },
          name: {
            type: "string",
          },
          email: {
            type: "string",
          },
          phone: {
            type: "string",
          },
          message: {
            type: "string",
          },
          artist: {
            oneOf: [
              { type: "string" },
              { $ref: "#/components/schemas/User" },
            ],
          },
          status: {
            type: "string",
            enum: ["pending", "confirmed", "rejected"],
          },
          createdAt: {
            type: "string",
            format: "date-time",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
          },
        },
      },
      CreateBookingRequest: {
        type: "object",
        properties: {
          name: {
            type: "string",
          },
          email: {
            type: "string",
          },
          phone: {
            type: "string",
          },
          message: {
            type: "string",
          },
          artistId: {
            type: "string",
          },
        },
        required: ["name", "email", "artistId"],
      },
      Subscription: {
        type: "object",
        properties: {
          id: {
            type: "string",
          },
          reader: {
            oneOf: [
              { type: "string" },
              { $ref: "#/components/schemas/User" },
            ],
          },
          artist: {
            oneOf: [
              { type: "string" },
              { $ref: "#/components/schemas/User" },
            ],
          },
          createdAt: {
            type: "string",
            format: "date-time",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
          },
        },
      },
      SubscriptionStatusResponse: {
        type: "object",
        properties: {
          subscribed: {
            type: "boolean",
          },
          subscription: {
            $ref: "#/components/schemas/Subscription",
          },
        },
      },
      LoginRequest: {
        type: "object",
        properties: {
          email: {
            type: "string",
            description: "The email of the user",
          },
          password: {
            type: "string",
            description: "The password of the user",
          },
        },
        required: ["email", "password"],
      },
      LoginResponse: {
        type: "object",
        properties: {
          token: {
            type: "string",
            description: "JWT token for authentication",
          },
          role: {
            type: "string",
            description: "Role of the authenticated user",
            enum: ["admin", "writer", "reader"],
          },
        },
      },
      CreateCommentRequest: {
        type: "object",
        properties: {
          content: {
            type: "string",
            description: "The content of the comment",
          },
          postId: {
            type: "string",
            description: "The ID of the post the comment is associated with",
          },
        },
        required: ["content", "postId"],
      },
      CreatePostRequest: {
        type: "object",
        properties: {
          slug: {
            type: "string",
            description: "Unique slug for the post",
          },
          title: {
            type: "string",
            description: "The title of the post",
          },
          content: {
            type: "string",
            description: "The full content of the post",
          },
          excerpt: {
            type: "string",
            description: "A short summary of the post",
          },
          image: {
            type: "string",
            format: "binary",
            description: "Image file for the post",
          },
        },
        required: ["slug", "title", "content", "excerpt", "image"],
      },
      UpdatePostRequest: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "The title of the post",
          },
          content: {
            type: "string",
            description: "The full content of the post",
          },
          excerpt: {
            type: "string",
            description: "A short summary of the post",
          },
          image: {
            type: "string",
            format: "binary",
            description: "Image file for the post",
          },
        },
      },
      UploadToGalleryResponse: {
        type: "object",
        properties: {
          message: {
            type: "string",
            description: "Confirmation message for the upload",
          },
          galleryImage: {
            $ref: "#/components/schemas/Gallery",
            description: "Details of the uploaded gallery image",
          },
        },
      },
      Complaint: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Complaint ID",
          },
          post: {
            type: "string",
            description: "ID of the post the complaint is associated with",
          },
          type: {
            type: "string",
            description: "Type of the complaint",
            enum: ["inappropriateContent", "spam", "harassment", "other"],
          },
          description: {
            type: "string",
            description: "Optional description of the complaint",
          },
          status: {
            type: "string",
            description: "Status of the complaint",
            enum: ["pending", "reviewed"],
          },
          createdAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp when the complaint was created",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp when the complaint was last updated",
          },
        },
      },
      GetComplaintsResponse: {
        type: "object",
        properties: {
          complaints: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: {
                  type: "string",
                  description: "Complaint ID",
                },
                post: {
                  type: "object",
                  properties: {
                    id: {
                      type: "string",
                      description: "Post ID",
                    },
                    title: {
                      type: "string",
                      description: "Post title",
                    },
                    slug: {
                      type: "string",
                      description: "Post slug",
                    },
                  },
                  description: "Details of the post the complaint is associated with",
                },
                type: {
                  type: "string",
                  description: "Type of the complaint",
                  enum: ["inappropriateContent", "spam", "harassment", "other"],
                },
                description: {
                  type: "string",
                  description: "Optional description of the complaint",
                },
                status: {
                  type: "string",
                  description: "Status of the complaint",
                  enum: ["pending", "reviewed"],
                },
                createdAt: {
                  type: "string",
                  format: "date-time",
                  description: "Timestamp when the complaint was created",
                },
                updatedAt: {
                  type: "string",
                  format: "date-time",
                  description: "Timestamp when the complaint was last updated",
                },
              },
            },
          },
          total: {
            type: "integer",
            description: "Total number of complaints",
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
