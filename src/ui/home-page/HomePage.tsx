import Header from "../general/Header";
import Hero from "./Hero";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="bg-black">
        <Hero />
      </main>
    </>
  );
}
