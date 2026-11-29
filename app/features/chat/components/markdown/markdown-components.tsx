import type { Components } from "react-markdown";
import { CodeBlock } from "./code-block";

/** Ánh xạ thẻ markdown sang phần tử có style của dự án (thay cho plugin typography). */
export const markdownComponents: Components = {
  p: ({ children }) => <p className="my-3 leading-7 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="my-3 list-disc space-y-1.5 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="my-3 list-decimal space-y-1.5 pl-6">{children}</ol>,
  li: ({ children }) => <li className="leading-7 marker:text-accent-600 dark:marker:text-accent-400">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-accent-700 underline underline-offset-2 dark:text-accent-400"
    >
      {children}
    </a>
  ),
  h1: ({ children }) => <h3 className="mt-5 mb-2 text-lg font-semibold">{children}</h3>,
  h2: ({ children }) => <h3 className="mt-5 mb-2 text-base font-semibold">{children}</h3>,
  h3: ({ children }) => <h4 className="mt-4 mb-2 font-semibold">{children}</h4>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-2 border-accent-500/60 pl-4 text-zinc-600 dark:text-zinc-400">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="glass-tint scroll-thin my-4 overflow-x-auto rounded-2xl">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="bg-white/50 px-4 py-2 font-medium dark:bg-white/5">{children}</th>,
  td: ({ children }) => (
    <td className="border-t border-zinc-900/5 px-4 py-2 dark:border-white/5">{children}</td>
  ),
  // Khối code tự render khung riêng trong CodeBlock
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const text = String(children ?? "");
    const language = /language-(\w+)/.exec(className ?? "")?.[1];
    if (language || text.includes("\n")) {
      return <CodeBlock language={language} code={text.replace(/\n$/, "")} />;
    }
    return (
      <code className="rounded-md bg-zinc-900/[0.06] px-1.5 py-0.5 font-mono text-[0.85em] dark:bg-white/10">
        {children}
      </code>
    );
  },
};
