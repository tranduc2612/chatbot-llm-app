import { Check, Copy } from "@phosphor-icons/react";
import { useCopyToClipboard } from "~/hooks/use-copy-to-clipboard";
import { Button, type ButtonProps } from "./button";

interface CopyButtonProps extends Omit<ButtonProps, "onClick" | "children"> {
  text: string;
}

export function CopyButton({ text, size = "xs", ...props }: CopyButtonProps) {
  const { copied, copy } = useCopyToClipboard();
  return (
    <Button size={size} onClick={() => copy(text)} {...props}>
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "Đã chép" : "Chép"}
    </Button>
  );
}
