import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBlock {
  id: string;
  type: string;
  content: unknown;
  props?: Record<string, unknown>;
  children?: IBlock[];
}

export interface IPost extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  blocks: IBlock[];
  authorId: mongoose.Types.ObjectId;
  tags: string[];
  status: "draft" | "published";
  readingTime: number;
  xpReward: number;
  aiSummary?: string;
  viewCount: number;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BlockSchema = new Schema(
  {
    id: String,
    type: String,
    content: Schema.Types.Mixed,
    props: Schema.Types.Mixed,
    children: [Schema.Types.Mixed],
  },
  { _id: false }
);

const PostSchema = new Schema<IPost>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, required: true, maxlength: 300 },
    coverImage: { type: String },
    blocks: { type: [BlockSchema], default: [] },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    readingTime: { type: Number, default: 1 },
    xpReward: { type: Number, default: 50 },
    aiSummary: { type: String },
    viewCount: { type: Number, default: 0 },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

PostSchema.index({ slug: 1 });
PostSchema.index({ status: 1, publishedAt: -1 });
PostSchema.index({ tags: 1 });

export const Post: Model<IPost> =
  mongoose.models.Post || mongoose.model<IPost>("Post", PostSchema);
