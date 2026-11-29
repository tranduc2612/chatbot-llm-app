import { CircleNotch } from "@phosphor-icons/react";
import { useNavigation } from "react-router";
import { Button } from "~/components/ui";

interface SubmitButtonProps {
  children: string;
  pendingLabel: string;
}

/** Nút submit tự chuyển sang trạng thái chờ khi form đang được gửi. */
export function SubmitButton({ children, pendingLabel }: SubmitButtonProps) {
  const isSubmitting = useNavigation().state === "submitting";
  return (
    <Button
      type="submit"
      variant="primary"
      disabled={isSubmitting}
      className="mt-1 h-11 w-full disabled:from-accent-700/80 disabled:to-accent-700/80 disabled:text-white/90"
    >
      {isSubmitting && <CircleNotch size={16} className="animate-spin motion-reduce:animate-none" />}
      {isSubmitting ? pendingLabel : children}
    </Button>
  );
}
