import { notFound } from "next/navigation";
import KidsPreview from "./preview";

export const dynamic = "force-dynamic";
export default function KidsPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <KidsPreview />;
}
