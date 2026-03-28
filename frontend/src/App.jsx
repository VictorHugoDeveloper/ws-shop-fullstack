import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import CatalogPage from "./pages/CatalogPage";
import CartPage from "./pages/CartPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="*" element={<Navigate to="/catalog" replace />} />
      </Route>
    </Routes>
  );
}
