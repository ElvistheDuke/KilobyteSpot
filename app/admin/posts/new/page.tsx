import { Metadata } from "next";
import { PostEditor } from "@/components/admin/PostEditor";

export const metadata: Metadata = { title: "New Post — Admin" };

export default function NewPostPage() {
  return <PostEditor />;
}
