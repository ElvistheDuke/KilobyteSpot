"use server";

import Anthropic from "@anthropic-ai/sdk";
import { IBlock } from "@/lib/db/models/Post";
import { auth } from "@/auth";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function blocksToPlainText(blocks: IBlock[]): string {
  const lines: string[] = [];

  function extract(block: IBlock) {
    if (Array.isArray(block.content)) {
      const text = (block.content as { text?: string }[])
        .map((c) => c.text ?? "")
        .join("");
      if (text.trim()) lines.push(text);
    }
    if (block.children) {
      block.children.forEach(extract);
    }
  }

  blocks.forEach(extract);
  return lines.join("\n\n");
}

export async function generateSummary(blocks: IBlock[]): Promise<string> {
  // Admin-only
  const session = await auth();
  if (session?.user?.role !== "admin") throw new Error("Unauthorized");

  const text = blocksToPlainText(blocks);
  if (!text.trim()) throw new Error("No content to summarize");

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 200,
    messages: [
      {
        role: "user",
        content: `Write a concise TL;DR summary (2-3 sentences) of this tech article. Be direct and highlight the key takeaway. No markdown, just plain text.\n\n${text.slice(0, 4000)}`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  return content.text.trim();
}

export async function simplifyContent(blocks: IBlock[]): Promise<string> {
  // Any authenticated user can simplify
  const session = await auth();
  if (!session?.user) throw new Error("Sign in to use this feature");

  const text = blocksToPlainText(blocks);
  if (!text.trim()) throw new Error("No content to simplify");

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 800,
    messages: [
      {
        role: "user",
        content: `Rewrite this tech article in simple, plain English for a beginner. Use short sentences, avoid jargon, and add brief explanations for technical terms. Keep the core ideas but make it much easier to understand. No markdown formatting.\n\n${text.slice(0, 4000)}`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  return content.text.trim();
}

export async function assistWriting(
  selectedText: string,
  instruction: string
): Promise<string> {
  // Admin-only (writing assistant is for post editors)
  const session = await auth();
  if (session?.user?.role !== "admin") throw new Error("Unauthorized");

  if (!selectedText.trim() || !instruction.trim()) {
    throw new Error("Both text and instruction are required");
  }

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 500,
    messages: [
      {
        role: "user",
        content: `You are an AI writing assistant for a tech blog. The user wants to improve a piece of text.\n\nInstruction: ${instruction}\n\nOriginal text:\n${selectedText}\n\nProvide the improved version only, no explanation.`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  return content.text.trim();
}
