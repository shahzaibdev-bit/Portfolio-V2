import type { Metadata } from "next";
import { PlayPage } from "@/components/play/PlayPage";

export const metadata: Metadata = { title: "Typing test, Shahzaib Ahmad", description: "Test your typing speed on a 3D mechanical keyboard and win new keycaps." };
export default function Page() { return <PlayPage />; }
