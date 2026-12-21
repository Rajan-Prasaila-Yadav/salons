import { Info } from "lucide-react";

export function DemoBanner({ storageMode }: { storageMode?: string }) {
  return (
    <div className="bg-[#173D32] text-[#FAF9F6] text-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-2 text-center">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#D8AD69]" />
        <p className="leading-snug">
          <span className="font-semibold text-[#D8AD69]">Demo Project:</span>{" "}
          Listed salons are reference listings, not confirmed partners. No real appointments are sent to businesses.
          {storageMode === "local_demo" ? " (Using local demo storage)" : ""}
        </p>
      </div>
    </div>
  );
}
