import { CopyButton } from "~/components/ui";

interface CodeBlockProps {
  language?: string;
  code: string;
}

export function CodeBlock({ language, code }: CodeBlockProps) {
  return (
    <div className="glass-tint my-4 overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-zinc-900/5 py-1.5 pr-2 pl-4 text-xs text-zinc-600 dark:border-white/5 dark:text-zinc-400">
        <span className="font-mono">{language || "text"}</span>
        <CopyButton text={code} />
      </div>
      <pre className="scroll-thin overflow-x-auto bg-zinc-900/[0.03] p-4 text-[13px] leading-relaxed dark:bg-black/25">
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}
