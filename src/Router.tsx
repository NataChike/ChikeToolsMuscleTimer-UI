import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard/Dashboard";
import Setting from "./pages/Setting/Setting";


export default function Router() {
    return (
        <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/setting" element={<Setting />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}