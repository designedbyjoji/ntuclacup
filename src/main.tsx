import { createRoot } from "react-dom/client";
import HomePage from "./ui/home-page/HomePage";
import RulesPage from "./ui/rules-page/RulesPage";
import ScoresPage from "./ui/scores-page/ScoresPage";
import StandingsPage from "./ui/scores-page/StandingsPage";
import VenuePage from "./ui/venue-page/VenuePage";
import { LangProvider } from "./i18n";
import "./styles/index.css";

// 簡易路由：依網址路徑決定要顯示哪一頁（新增頁面就在這裡加一行）
// Vercel 上由 vercel.json 的 rewrites 把所有路徑都導回 index.html
const PAGES: Record<string, () => JSX.Element> = {
  "/rules": RulesPage,
  "/scores": ScoresPage,       // 賽程戰績 › 即時比分
  "/standings": StandingsPage, // 賽程戰績 › 球隊戰績
  "/venue": VenuePage,
};

const path = window.location.pathname.replace(/\/+$/, "") || "/";
const Page = PAGES[path] ?? HomePage;

createRoot(document.getElementById("root")!).render(
  <LangProvider>
    <Page />
  </LangProvider>,
);
