import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./lib/AuthContext";
import Navbar from "./components/utils/Navbar";
import HomePage from "./pages/HomePage";
import TripsPage from "./pages/TripsPage";
import TripDetailPage from "./pages/TripDetailPage";
import NewTripPage from "./pages/NewTripPage";
import NewLocationPage from "./pages/NewLocationPage";
import GlobePage from "./pages/GlobePage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/trips" element={<TripsPage />} />
          <Route path="/trips/new" element={<NewTripPage />} />
          <Route path="/trips/:tripId" element={<TripDetailPage />} />
          <Route path="/trips/:tripId/itinerary/new" element={<NewLocationPage />} />
          <Route path="/globe" element={<GlobePage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
