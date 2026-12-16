import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';

// Routes métier chargées à la demande : la vitrine ne paie pas leur poids.
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Home = lazy(() => import('./pages/Home'));
const NewRequest = lazy(() => import('./pages/NewRequest'));
const MissionTracking = lazy(() => import('./pages/MissionTracking'));
const RequestDetail = lazy(() => import('./pages/RequestDetail'));
const IntervenantHome = lazy(() => import('./pages/IntervenantHome'));
const IntervenantMission = lazy(() => import('./pages/IntervenantMission'));
const ResponsableDashboard = lazy(() => import('./pages/ResponsableDashboard'));
const Aide = lazy(() => import('./pages/Aide'));
const Missions = lazy(() => import('./pages/Missions'));
const Profile = lazy(() => import('./pages/Profile'));
const Profits = lazy(() => import('./pages/Profits'));
const DemoLogin = lazy(() => import('./pages/DemoLogin'));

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
      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
        <Route path="/new-request" element={<NewRequest />} />
        <Route path="/mission/:id" element={<MissionTracking />} />
        <Route path="/request/:id" element={<RequestDetail />} />
        <Route path="/intervenant" element={<IntervenantHome />} />
        <Route path="/intervenant-mission/:id" element={<IntervenantMission />} />
        <Route path="/responsable" element={<ResponsableDashboard />} />
        <Route path="/aide" element={<Aide />} />
        <Route path="/missions" element={<Missions />} />
        <Route path="/profil" element={<Profile />} />
        <Route path="/profits" element={<Profits />} />
        <Route path="/demo-login" element={<DemoLogin />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
