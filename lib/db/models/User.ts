import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  image?: string;
  username: string;
  role: "user" | "admin";
  xp: number;
  level: number;
  streak: number;
  lastActiveDate?: Date;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: { type: String },
    username: { type: String, unique: true, sparse: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    lastActiveDate: { type: Date },
    bio: { type: String, maxlength: 300 },
  },
  { timestamps: true }
);

// Auto-generate username from name on first save
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(UserSchema as any).pre("save", function (this: IUser, next: () => void) {
  if (!this.username && this.name) {
    const base = this.name
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");
    this.username = `${base}_${Math.floor(Math.random() * 9999)}`;
  }
  next();
});

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
