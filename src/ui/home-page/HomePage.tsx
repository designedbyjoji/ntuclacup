import Header from "../general/Header";
import Hero from "./Hero";
import { usePageTitle } from "@/i18n";

export default function HomePage() {
  usePageTitle({
    zh: "Battle LA. 2026｜臺大文學院籃球邀請賽",
    en: "Battle LA. 2026 | NTU College of Liberal Arts Basketball Invitational",
  });

  return (
    <>
      <Header />
      <main className="bg-black">
        <Hero />
      </main>
    </>
  );
}
