import { Schema } from "mongoose";

export function applyBaseSchemaConfig(schema: Schema) {
  schema
    .virtual("id")
    .get(function (this: { _id: { toHexString: () => string } }) {
      return this._id.toHexString();
    });

  schema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: (_, ret) => {
      delete ret._id;
    },
  });
}
