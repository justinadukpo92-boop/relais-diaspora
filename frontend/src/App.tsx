import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import NewRequest from './pages/NewRequest';
import MissionTracking from './pages/MissionTracking';
import IntervenantHome from './pages/IntervenantHome';
import IntervenantMission from './pages/IntervenantMission';
import ResponsableDashboard from './pages/ResponsableDashboard'; // <-- Nouvel import

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/new-request" element={<NewRequest />} />
        <Route path="/mission/:id" element={<MissionTracking />} />
        <Route path="/intervenant" element={<IntervenantHome />} />
        <Route path="/intervenant-mission/:id" element={<IntervenantMission />} />
        <Route path="/responsable" element={<ResponsableDashboard />} /> {/* <-- Nouvelle route */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;