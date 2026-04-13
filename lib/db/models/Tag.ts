import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITag extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  color: string;
  icon: string;
  postCount: number;
  createdAt: Date;
}

const TagSchema = new Schema<ITag>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    color: { type: String, default: "#7c3aed" },
    icon: { type: String, default: "Tag" },
    postCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Tag: Model<ITag> =
  mongoose.models.Tag || mongoose.model<ITag>("Tag", TagSchema);
