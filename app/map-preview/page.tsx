import type { Metadata } from "next";
import { MapPreview } from "@/components/MapPreview";

export const metadata: Metadata = {
  title: "Map Preview · DSA Journey",
  description: "Validated tile-catalog map preview rendered by the game canvas.",
};

export default function MapPreviewPage() {
  return <MapPreview />;
}
