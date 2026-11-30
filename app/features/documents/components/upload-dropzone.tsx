import { UploadSimple } from "@phosphor-icons/react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "~/lib/cn";

interface UploadDropzoneProps {
  onFiles: (files: FileList) => void;
  children: ReactNode;
  className?: string;
}

const hasFiles = (e: React.DragEvent) => e.dataTransfer.types.includes("Files");

/** Bọc một vùng để thả file vào; khi đang kéo file qua thì phủ một lớp gợi ý. */
export function UploadDropzone({ onFiles, children, className }: UploadDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  // dragenter/dragleave bắn cho cả phần tử con: đếm để biết khi nào thực sự rời vùng
  const depth = useRef(0);

  return (
    <div
      className={cn("relative", className)}
      onDragEnter={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        depth.current += 1;
        setDragging(true);
      }}
      onDragOver={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
      }}
      onDragLeave={(e) => {
        if (!hasFiles(e)) return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setDragging(false);
      }}
      onDrop={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        depth.current = 0;
        setDragging(false);
        if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
      }}
    >
      {children}
      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-3xl border-2 border-dashed border-accent-500 bg-accent-50/80 backdrop-blur-sm dark:bg-zinc-950/70">
          <div className="flex flex-col items-center gap-2 text-accent-700 dark:text-accent-200">
            <UploadSimple size={28} />
            <p className="text-sm font-medium">Thả file vào đây để tải lên</p>
          </div>
        </div>
      )}
    </div>
  );
}
