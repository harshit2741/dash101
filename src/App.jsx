import { StoreProvider, useStore } from './store.jsx';
import { Sidebar, Topbar, Palette, Toasts, Footer, Banner, MobileNav, GuidedDemo } from './components/Shell.jsx';
import CaseDrawer from './components/CaseDrawer.jsx';
import CommandCenter from './pages/CommandCenter.jsx';
import ImpactSimulator from './pages/ImpactSimulator.jsx';
import Modules from './pages/Modules.jsx';
import WorkQueue from './pages/WorkQueue.jsx';
import Pipeline from './pages/Pipeline.jsx';
import Stakeholders from './pages/Stakeholders.jsx';
import RocClock from './pages/RocClock.jsx';
import Escalation from './pages/Escalation.jsx';
import KpiLibrary from './pages/KpiLibrary.jsx';

const PAGES = {
  command: CommandCenter, impact: ImpactSimulator, modules: Modules,
  queue: WorkQueue, pipeline: Pipeline, stakeholders: Stakeholders,
  roc: RocClock, escalation: Escalation, kpis: KpiLibrary,
};

function Shell() {
  const { page, theme, present, typeFilter } = useStore();
  // Set before children render so charts pick the right palette
  document.documentElement.dataset.theme = theme;
  const Page = PAGES[page];
  return (
    <>
      <div className="ambient" />
      <div className="orb o1" />
      <div className="orb o2" />
      <div className={`app ${present ? 'present' : ''}`}>
        <Sidebar />
        <main className="main">
          <Topbar />
          <Banner />
          <Page key={`${page}-${typeFilter}`} />
          <Footer />
        </main>
      </div>
      <MobileNav />
      <GuidedDemo />
      <CaseDrawer />
      <Palette />
      <Toasts />
    </>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
