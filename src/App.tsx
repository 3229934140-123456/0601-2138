import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import MainMenu from "@/pages/MainMenu";
import LevelSelect from "@/pages/LevelSelect";
import GamePlay from "@/pages/GamePlay";
import ItemShop from "@/pages/ItemShop";
import AchievementGallery from "@/pages/AchievementGallery";
import Leaderboard from "@/pages/Leaderboard";
import LocalSettings from "@/pages/LocalSettings";
import StoryView from "@/pages/StoryView";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainMenu />} />
        <Route path="/levels" element={<LevelSelect />} />
        <Route path="/game/:levelId" element={<GamePlay />} />
        <Route path="/shop" element={<ItemShop />} />
        <Route path="/achievements" element={<AchievementGallery />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/settings" element={<LocalSettings />} />
        <Route path="/story" element={<StoryView />} />
        <Route path="*" element={<MainMenu />} />
      </Routes>
    </Router>
  );
}
