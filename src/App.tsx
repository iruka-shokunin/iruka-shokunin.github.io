import { useEffect } from "react";
import { About } from "./components/About.tsx";
import { AnimeTeaser } from "./components/AnimeTeaser.tsx";
import { AiTools } from "./components/AiTools.tsx";
import { BackToTop } from "./components/BackToTop.tsx";
import { ContactForm } from "./components/ContactForm.tsx";
import { Footer } from "./components/Footer.tsx";
import { ChristmasLights, ChristmasSnow } from "./components/Christmas.tsx";
import { NewYearBand, NewYearFlecks } from "./components/NewYear.tsx";
import { Header } from "./components/Header.tsx";
import { Hero } from "./components/Hero.tsx";
import { LineStamps } from "./components/LineStamps.tsx";
import { Shops } from "./components/Shops.tsx";
import { Marquee } from "./components/Marquee.tsx";
import { ViewCounter } from "./components/ViewCounter.tsx";
import { Works } from "./components/Works.tsx";
import { LangProvider, useLang } from "./lang.tsx";

function Shell() {
  const { lang } = useLang();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <ViewCounter>
      <Header />
      <ChristmasLights />
      <ChristmasSnow />
      <NewYearBand />
      <NewYearFlecks />
      <main id="content">
        <Hero />
        <Marquee />
        <Works />
        <AnimeTeaser />
        <LineStamps />
        <About />
        <AiTools />
        <Shops />
        <ContactForm />
      </main>
      <Footer />
      <BackToTop />
    </ViewCounter>
  );
}

export default function App() {
  return (
    <LangProvider>
      <Shell />
    </LangProvider>
  );
}
