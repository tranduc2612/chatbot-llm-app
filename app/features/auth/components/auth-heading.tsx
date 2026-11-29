interface AuthHeadingProps {
  title: string;
  description: string;
}

export function AuthHeading({ title, description }: AuthHeadingProps) {
  return (
    <div className="mb-6 sm:mb-7 short:mb-4">
      <h1 className="text-2xl leading-tight sm:text-[28px] font-semibold tracking-tight text-balance">{title}</h1>
      <p className="mt-1.5 text-sm text-pretty text-zinc-600 dark:text-zinc-400">{description}</p>
    </div>
  );
}
