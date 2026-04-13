"use client";

import { useEffect, useRef } from "react";
import "@blocknote/mantine/style.css";
import { useCreateBlockNote, BlockNoteViewRaw } from "@blocknote/react";
import { MantineProvider } from "@mantine/core";

interface BlockNoteEditorWrapperProps {
  initialBlocks?: unknown[];
  onChange: (blocks: unknown[]) => void;
}

export default function BlockNoteEditorWrapper({
  initialBlocks,
  onChange,
}: BlockNoteEditorWrapperProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorOptions: Record<string, unknown> = {};
  if (initialBlocks?.length) {
    editorOptions.initialContent = initialBlocks;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editor = useCreateBlockNote(editorOptions as any);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const unsubscribe = editor.onChange(() => {
      onChangeRef.current(editor.document as unknown[]);
    });
    return unsubscribe;
  }, [editor]);

  return (
    <MantineProvider>
      <div className="py-4 [&_.bn-container]:bg-transparent [&_.bn-editor]:text-[#f0f0ff] [&_.bn-editor]:min-h-[400px]">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <BlockNoteViewRaw
          editor={editor as any}
          theme="dark"
        />
      </div>
    </MantineProvider>
  );
}
