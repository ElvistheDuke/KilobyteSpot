import { IBlock } from "@/lib/db/models/Post";
import { codeToHtml } from "shiki";

interface BlockRendererProps {
  blocks: IBlock[];
}

function getTextContent(
  content: unknown
): { text: string; styles?: Record<string, unknown> }[] {
  if (!Array.isArray(content)) return [];
  return content as { text: string; styles?: Record<string, unknown> }[];
}

function renderInlineText(
  content: { text: string; styles?: Record<string, unknown> }[]
) {
  return content.map((item, i) => {
    let text: React.ReactNode = item.text;

    if (item.styles?.bold) text = <strong key={i}>{text}</strong>;
    if (item.styles?.italic) text = <em key={i}>{text}</em>;
    if (item.styles?.underline)
      text = <u key={i}>{text}</u>;
    if (item.styles?.strikethrough)
      text = <s key={i}>{text}</s>;
    if (item.styles?.code)
      text = (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-white/[0.08] text-violet-300 font-mono text-[0.9em]"
        >
          {text}
        </code>
      );

    return <span key={i}>{text}</span>;
  });
}

async function CodeBlock({ code, language }: { code: string; language: string }) {
  let highlighted = "";
  try {
    highlighted = await codeToHtml(code, {
      lang: language || "text",
      theme: "github-dark-dimmed",
    });
  } catch {
    highlighted = `<pre><code>${code}</code></pre>`;
  }

  return (
    <div
      className="my-6 rounded-xl overflow-hidden border border-white/[0.06]"
      dangerouslySetInnerHTML={{ __html: highlighted }}
    />
  );
}

export async function BlockRenderer({ blocks }: BlockRendererProps) {
  const rendered = await Promise.all(
    blocks.map(async (block, i) => {
      const content = getTextContent(block.content);
      const props = block.props as Record<string, unknown> | undefined;

      switch (block.type) {
        case "heading": {
          const level = (props?.level as number) ?? 2;
          const text = renderInlineText(content);
          if (level === 1)
            return (
              <h1 key={i} className="text-3xl font-bold text-white mt-8 mb-4">
                {text}
              </h1>
            );
          if (level === 2)
            return (
              <h2 key={i} className="text-2xl font-bold text-white mt-7 mb-3">
                {text}
              </h2>
            );
          return (
            <h3 key={i} className="text-xl font-semibold text-white mt-6 mb-2">
              {text}
            </h3>
          );
        }

        case "paragraph":
          return (
            <p key={i} className="text-[#d0d0e8] leading-relaxed mb-4">
              {renderInlineText(content)}
            </p>
          );

        case "bulletListItem":
          return (
            <li key={i} className="text-[#d0d0e8] leading-relaxed ml-4 mb-1">
              {renderInlineText(content)}
            </li>
          );

        case "numberedListItem":
          return (
            <li
              key={i}
              className="text-[#d0d0e8] leading-relaxed ml-4 mb-1 list-decimal"
            >
              {renderInlineText(content)}
            </li>
          );

        case "codeBlock": {
          const code = content.map((c) => c.text).join("");
          const language = (props?.language as string) ?? "text";
          return <CodeBlock key={i} code={code} language={language} />;
        }

        case "image": {
          const url = props?.url as string;
          const caption = props?.caption as string | undefined;
          if (!url) return null;
          return (
            <figure key={i} className="my-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={caption ?? ""}
                className="w-full rounded-xl border border-white/[0.06]"
              />
              {caption && (
                <figcaption className="text-xs text-center text-[#888899] mt-2">
                  {caption}
                </figcaption>
              )}
            </figure>
          );
        }

        case "quote":
          return (
            <blockquote
              key={i}
              className="border-l-4 border-violet-500 pl-4 my-5 text-[#d0d0e8] italic"
            >
              {renderInlineText(content)}
            </blockquote>
          );

        case "callout": {
          const emoji = (props?.emoji as string) ?? "💡";
          return (
            <div
              key={i}
              className="flex gap-3 p-4 bg-violet-500/10 border border-violet-500/20 rounded-xl my-5"
            >
              <span className="text-xl shrink-0">{emoji}</span>
              <p className="text-[#d0d0e8] leading-relaxed">
                {renderInlineText(content)}
              </p>
            </div>
          );
        }

        case "table":
          return null; // Skip for now

        default:
          if (content.length > 0) {
            return (
              <p key={i} className="text-[#d0d0e8] leading-relaxed mb-4">
                {renderInlineText(content)}
              </p>
            );
          }
          return null;
      }
    })
  );

  return <>{rendered}</>;
}
