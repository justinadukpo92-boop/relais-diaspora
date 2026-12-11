import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import NewRequest from './pages/NewRequest';
import MissionTracking from './pages/MissionTracking';
import IntervenantHome from './pages/IntervenantHome';
import IntervenantMission from './pages/IntervenantMission';
import ResponsableDashboard from './pages/ResponsableDashboard';
import Aide from './pages/Aide';
import Landing from './pages/Landing';
import Register from './pages/Register';

function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!offline) return null;
  return (
    <div
      role="alert"
      className="fixed top-0 left-0 right-0 z-[60] bg-amber-500 text-white text-center text-sm font-semibold py-2 px-4"
    >
      ⚠️ Vous êtes hors connexion — certaines actions seront impossibles jusqu'au retour du réseau.
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <OfflineBanner />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
        <Route path="/new-request" element={<NewRequest />} />
        <Route path="/mission/:id" element={<MissionTracking />} />
        <Route path="/intervenant" element={<IntervenantHome />} />
        <Route path="/intervenant-mission/:id" element={<IntervenantMission />} />
        <Route path="/responsable" element={<ResponsableDashboard />} />
        <Route path="/aide" element={<Aide />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
