import { useState } from "react";
import Navbar from "./components/Navbar";
import OwnedVehicles from "./components/OwnedVehicles";
import { Routes, Route } from "react-router-dom";
import VehiclesDetails from "./components/VehiclesDetails";


function App() {
    return (
        <div>
            <Navbar />
            <Routes>
                <Route path="/" element={<OwnedVehicles />} />
                <Route path="/vehicle/:id" element={<VehiclesDetails />} />
            </Routes>
        </div>
    );
}

export default App;
