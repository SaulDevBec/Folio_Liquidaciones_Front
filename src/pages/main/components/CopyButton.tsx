import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  textToCopy: string;
  className?: string;
}

export const CopyButton = ({ textToCopy, className }: CopyButtonProps) => {
  const [hasCopied, setHasCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(textToCopy);
    setHasCopied(true);

    setTimeout(() => {
      setHasCopied(false);
    }, 2000);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleCopy}
      className={cn("hover:bg-primary/10 relative z-50 h-8 w-8", className)}
    >
      <Copy
        className={cn(
          "h-4 w-4 transition-all duration-300 ease-in-out",
          hasCopied
            ? "scale-0 opacity-0"
            : "text-primary scale-100 opacity-100 hover:text-white",
        )}
      />

      <Check
        className={cn(
          "absolute h-4 w-4 text-emerald-500 transition-all duration-300 ease-in-out",
          hasCopied ? "scale-100 opacity-100" : "scale-0 opacity-0",
        )}
      />
    </Button>
  );
};
