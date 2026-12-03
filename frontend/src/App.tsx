import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import NewRequest from './pages/NewRequest';
import MissionTracking from './pages/MissionTracking';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/new-request" element={<NewRequest />} />
        <Route path="/mission" element={<MissionTracking />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;