import mongoose, { Schema, Document, Model } from "mongoose";

export type ReactionType = "fire" | "heart" | "mindblown" | "rocket";

export interface IReaction extends Document {
  _id: mongoose.Types.ObjectId;
  postId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: ReactionType;
  createdAt: Date;
}

const ReactionSchema = new Schema<IReaction>(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["fire", "heart", "mindblown", "rocket"],
      required: true,
    },
  },
  { timestamps: true }
);

// One reaction per user per post
ReactionSchema.index({ postId: 1, userId: 1 }, { unique: true });

export const Reaction: Model<IReaction> =
  mongoose.models.Reaction ||
  mongoose.model<IReaction>("Reaction", ReactionSchema);
