import Image from "next/image";
import { cn } from "@/lib/cn";
import type { Shot } from "@/lib/products";

/** A real product screenshot in a laptop-browser, phone or TV frame. */
export function ShotFrame({ shot, className, priority }: { shot: Shot; className?: string; priority?: boolean }) {
  const img = (
    <Image
      src={shot.src}
      alt={shot.alt}
      fill
      unoptimized
      priority={priority}
      sizes="(min-width: 1024px) 50vw, 100vw"
      className="object-cover object-top"
    />
  );

  if (shot.frame === "phone") {
    return (
      <div className={cn("mx-auto w-full max-w-[17rem]", className)}>
        <div className="rounded-[2.6rem] border border-white/10 bg-[#0c1024] p-2.5 shadow-[0_40px_90px_-24px_rgb(0_0_0/0.65)]">
          <div className="relative aspect-[390/844] overflow-hidden rounded-[2.1rem] bg-white">
            <div aria-hidden className="absolute top-2 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-[#0c1024]" />
            {img}
          </div>
        </div>
      </div>
    );
  }

  if (shot.frame === "tv") {
    return (
      <div className={cn("w-full", className)}>
        <div className="rounded-[1.4rem] border border-white/10 bg-[#05060f] p-3 shadow-[0_40px_90px_-24px_rgb(0_0_0/0.65)]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl">{img}</div>
        </div>
        <div aria-hidden className="mx-auto h-3 w-1/4 rounded-b-xl bg-[#05060f]/80" />
      </div>
    );
  }

  return (
    <div className={cn("w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0c1024] shadow-[0_40px_90px_-24px_rgb(0_0_0/0.55)]", className)}>
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        {shot.url && (
          <span className="ml-3 truncate rounded-md bg-white/[0.06] px-3 py-1 font-mono text-[0.7rem] text-white/55">{shot.url}</span>
        )}
      </div>
      <div className="relative aspect-[16/10] bg-white">{img}</div>
    </div>
  );
}
