import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import config from "./config";

import Home           from "./pages/Home";
import Properties     from "./pages/Properties";
import PropertyDetail from "./pages/PropertyDetail";
import Tasacion       from "./pages/Tasacion";
import Proceso        from "./pages/Proceso";
import About          from "./pages/About";
import Contact        from "./pages/Contact";
import Favorites      from "./pages/Favorites";
import WhatsAppFloat  from "./components/WhatsAppFloat";

import Login           from "./pages/admin/Login";
import Dashboard       from "./pages/admin/dashboard";
import Leads           from "./pages/admin/Leads";
import Insights        from "./pages/admin/Insights";
import NewProperty     from "./pages/admin/NewProperty";
import EditProperty    from "./pages/admin/EditProperty";
import PropertiesManager from "./pages/admin/PropertiesManager";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function injectTheme() {
  const r = document.documentElement;
  const { colors: c, fonts: f, brand } = config;
  const vars = {
    "--primary":      c.primary,
    "--accent":       c.accent,
    "--accent-dark":  c.accentDark,
    "--bg":           c.background,
    "--surface":      c.surface,
    "--surface-alt":  c.surfaceAlt,
    "--text":         c.text,
    "--text-muted":   c.textMuted,
    "--text-light":   c.textLight,
    "--border":       c.border,
    "--border-dark":  c.borderDark,
    "--overlay":      c.overlay,
    "--hero-overlay": c.heroOverlay,
    "--font-display": f.heading,
    "--font-body":    f.body,
    "--font-accent":  f.accent || f.heading,
    "--font-data":    f.data || "monospace",
  };
  Object.entries(vars).forEach(([k, v]) => r.style.setProperty(k, v));

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = f.googleFontsUrl;
  document.head.appendChild(link);

  document.title = `${brand.name} | Inmobiliaria Premium`;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", brand.slogan);
}

// Detecta si la ruta es del admin
function isAdminRoute(pathname) {
  return pathname.startsWith("/admin");
}

function Layout() {
  const { pathname } = useLocation();
  const admin = isAdminRoute(pathname);

  return (
    <>
      <ScrollTop />
      <Routes>
        {/* PÚBLICO */}
        <Route path="/"                  element={<Home />} />
        <Route path="/propiedades"       element={<Properties />} />
        <Route path="/propiedades/:slug" element={<PropertyDetail />} />
        <Route path="/tasacion"          element={<Tasacion />} />
        <Route path="/proceso"           element={<Proceso />} />
        <Route path="/nosotros"          element={<About />} />
        <Route path="/contacto"          element={<Contact />} />
        <Route path="/favoritos"         element={<Favorites />} />

        {/* ADMIN — sin navbar ni footer */}
        <Route path="/admin/login"       element={<Login />} />
        <Route path="/admin/dashboard"   element={<Dashboard />} />
        <Route path="/admin/leads"       element={<Leads />} />
        <Route path="/admin/insights"    element={<Insights />} />
        <Route path="/admin/new"         element={<NewProperty />} />
        <Route path="/admin/edit/:id"    element={<EditProperty />} />
        <Route path="/admin/properties"  element={<PropertiesManager />} />
      </Routes>

      {/* WhatsApp solo en rutas públicas */}
      {!admin && <WhatsAppFloat />}
    </>
  );
}

export default function App() {
  useEffect(() => { injectTheme(); }, []);

  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}