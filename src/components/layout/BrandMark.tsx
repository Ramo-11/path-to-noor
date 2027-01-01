import Image from "next/image";

export function BrandMark({ className = "size-11" }: { className?: string }) {
  return (
    <Image src="/brand/mark.png" alt="" width={44} height={44} className={`shrink-0 ${className}`} />
  );
}
