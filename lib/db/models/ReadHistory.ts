import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReadHistory extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  postId: mongoose.Types.ObjectId;
  scrollDepth: number;
  xpEarned: number;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReadHistorySchema = new Schema<IReadHistory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    scrollDepth: { type: Number, default: 0, min: 0, max: 100 },
    xpEarned: { type: Number, default: 0 },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

// One read record per user per post
ReadHistorySchema.index({ userId: 1, postId: 1 }, { unique: true });
ReadHistorySchema.index({ userId: 1, createdAt: -1 });

export const ReadHistory: Model<IReadHistory> =
  mongoose.models.ReadHistory ||
  mongoose.model<IReadHistory>("ReadHistory", ReadHistorySchema);
