import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import FoodListings from "./pages/FoodListings";
import AddFood from "./pages/AddFood";
import EditFood from "./pages/EditFood";

import RestaurantDashboard from "./pages/RestaurantDashboard";
import NGODashboard from "./pages/NGODashboard";
import VolunteerDashboard from "./pages/VolunteerDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/food-listings" element={<FoodListings />} />
        <Route path="/add-food" element={<AddFood />} />
        <Route path="/edit-food/:id" element={<EditFood />} />

        <Route
          path="/restaurant-dashboard"
          element={<RestaurantDashboard />}
        />

        <Route
          path="/ngo-dashboard"
          element={<NGODashboard />}
        />

        <Route
          path="/volunteer-dashboard"
          element={<VolunteerDashboard />}
        />

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;