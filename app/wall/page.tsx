import type { Metadata } from "next";
import { WallPage } from "@/components/wall/WallPage";

export const metadata: Metadata = { title: "The fingerprint wall, Shahzaib Ahmad", description: "A 3D map of everyone who stopped by. Add your fingerprint." };
export default function Page() { return <WallPage />; }
