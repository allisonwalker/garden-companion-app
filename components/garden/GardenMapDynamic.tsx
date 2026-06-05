"use client";
import dynamic from "next/dynamic";

const GardenMap = dynamic(() => import("./GardenMap"), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full rounded-xl bg-stone-100 animate-pulse flex items-center justify-center text-stone-400 text-sm">
      Loading map…
    </div>
  ),
});

export default GardenMap;
