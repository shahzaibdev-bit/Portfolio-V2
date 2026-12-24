import { Shell } from "@/components/Shell";
import { Hero } from "@/components/Hero";
import { Cards } from "@/components/Cards";
import { Stack } from "@/components/Stack";
import { More, Work } from "@/components/Work";
import { About } from "@/components/About";
import { Mark } from "@/components/Mark";
import { Contact } from "@/components/Contact";
import { Gap } from "@/components/Section";

export default function Home() {
  return (
    <Shell>
      <Hero /><Gap /><Cards /><Stack /><Work /><Gap /><About /><Gap /><More /><Gap /><Mark /><Gap /><Contact />
    </Shell>
  );
}
