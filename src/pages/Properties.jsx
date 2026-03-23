import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PropertyCard from "../components/PropertyCard";
import config from "../config";
import { useProperties } from "../hooks/useProperties";
import "./Properties.css";

const OPERATIONS = ["todas", "venta", "alquiler"];
const TYPES = ["todos", "casa", "departamento", "dúplex", "oficina", "local comercial", "terreno", "lote"];
const ZONES = [
  "todas", "Centro", "Microcentro", "Barrio Libertad", "Barrio Jardín",
  "Barrio Alberdi", "Barrio Belgrano", "Barrio Ramón Carrillo", "Barrio Palermo",
  "La Banda", "Termas de Río Hondo", "Zona Norte", "Zona Sur", "Barrio Privado",
];
const SORT_OPTIONS = [
  { value: "default",    label: "Destacadas primero" },
  { value: "price-asc",  label: "Menor precio"       },
  { value: "price-desc", label: "Mayor precio"        },
  { value: "new",        label: "Más recientes"       },
];

// ── Dropdown filter component ──────────────────────────────────
function FilterDropdown({ label, value, options, onChange, formatLabel }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const isActive = value !== options[0];

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className={`fd-wrap ${isActive ? "fd-wrap--active" : ""}`} ref={ref}>
      <button className="fd-trigger" onClick={() => setOpen(o => !o)}>
        <span className="fd-trigger__label">{label}</span>
        <span className="fd-trigger__value">{formatLabel ? formatLabel(value) : value}</span>
        <svg className={`fd-trigger__chevron ${open ? "fd-trigger__chevron--open" : ""}`}
          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>
      {open && (
        <div className="fd-dropdown">
          {options.map((opt) => (
            <button
              key={opt}
              className={`fd-option ${value === opt ? "fd-option--active" : ""}`}
              onClick={() => { onChange(opt); setOpen(false); }}
            >
              {formatLabel ? formatLabel(opt) : opt}
              {value === opt && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [op,          setOp]          = useState(searchParams.get("op")   || "todas");
  const [type,        setType]        = useState(searchParams.get("type") || "todos");
  const [zone,        setZone]        = useState(searchParams.get("q")    || "todas");
  const [sort,        setSort]        = useState("default");
  const [search,      setSearch]      = useState(searchParams.get("search") || "");
  const [view,        setView]        = useState("grid");
  const [mobileSidebar, setMobileSidebar] = useState(false);

  useEffect(() => {
    setOp(searchParams.get("op")   || "todas");
    setType(searchParams.get("type") || "todos");
    setZone(searchParams.get("q")    || "todas");
  }, [searchParams]);

  const { properties: filtered, total, loading } = useProperties({
    operation:    op   !== "todas" ? op   : undefined,
    type:         type !== "todos" ? type : undefined,
    neighborhood: zone !== "todas" ? zone : undefined,
    search:       search.trim()   || undefined,
    sort,
    limit: 24,
    offset: 0,
  });

  const activeCount = [
    op !== "todas", type !== "todos", zone !== "todas", !!search
  ].filter(Boolean).length;

  const clearAll = () => {
    setOp("todas"); setType("todos"); setZone("todas");
    setSearch(""); setSort("default"); setSearchParams({});
  };

  const capFirst = (s) => s === "todas" || s === "todos" ? `Todas` : s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <>
      <Navbar forceSolid />

      {/* Mobile sidebar overlay */}
      {mobileSidebar && (
        <div className="mobile-overlay" onClick={() => setMobileSidebar(false)} />
      )}

      {/* Mobile sidebar */}
      <div className={`mobile-sidebar ${mobileSidebar ? "mobile-sidebar--open" : ""}`}>
        <div className="mobile-sidebar__header">
          <span className="mobile-sidebar__title">Filtros</span>
          <button className="mobile-sidebar__close" onClick={() => setMobileSidebar(false)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="mobile-sidebar__body">
          <div className="mobile-filter-group">
            <label className="mobile-filter-label">Operación</label>
            {OPERATIONS.map(o => (
              <button key={o} className={`mobile-filter-pill ${op === o ? "mobile-filter-pill--on" : ""}`}
                onClick={() => setOp(o)}>
                {capFirst(o)}
              </button>
            ))}
          </div>

          <div className="mobile-filter-group">
            <label className="mobile-filter-label">Tipo de propiedad</label>
            <div className="mobile-filter-grid">
              {TYPES.map(t => (
                <button key={t} className={`mobile-filter-chip ${type === t ? "mobile-filter-chip--on" : ""}`}
                  onClick={() => setType(t)}>
                  {capFirst(t)}
                </button>
              ))}
            </div>
          </div>

          <div className="mobile-filter-group">
            <label className="mobile-filter-label">Zona</label>
            <select className="mobile-filter-select" value={zone} onChange={e => setZone(e.target.value)}>
              {ZONES.map(z => <option key={z} value={z}>{z === "todas" ? "Todas las zonas" : z}</option>)}
            </select>
          </div>

          <div className="mobile-filter-group">
            <label className="mobile-filter-label">Ordenar por</label>
            {SORT_OPTIONS.map(s => (
              <button key={s.value} className={`mobile-filter-pill ${sort === s.value ? "mobile-filter-pill--on" : ""}`}
                onClick={() => setSort(s.value)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mobile-sidebar__footer">
          {activeCount > 0 && (
            <button className="mobile-clear-btn" onClick={() => { clearAll(); setMobileSidebar(false); }}>
              Limpiar filtros
            </button>
          )}
          <button className="mobile-apply-btn" onClick={() => setMobileSidebar(false)}>
            Ver {total || filtered.length} propiedades
          </button>
        </div>
      </div>

      <main className="props-page">

        {/* HEADER */}
        <div className="props-page__header">
          <div className="container">
            <span className="eyebrow">{config.properties.listSubtitle}</span>
            <h1 className="display props-page__title">{config.properties.listTitle}</h1>
          </div>
        </div>

        {/* FILTERS BAR */}
        <div className="props-filters">
          <div className="container">
            <div className="props-filters__inner">

              {/* Search */}
              <div className="props-search">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                </svg>
                <input
                  type="text"
                  placeholder="Buscar propiedad..."
                  className="props-search__input"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                {search && (
                  <button className="props-search__clear" onClick={() => setSearch("")}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                )}
              </div>

              {/* Desktop dropdowns */}
              <div className="props-dropdowns">
                <FilterDropdown
                  label="Operación" value={op} options={OPERATIONS}
                  onChange={setOp} formatLabel={capFirst}
                />
                <FilterDropdown
                  label="Tipo" value={type} options={TYPES}
                  onChange={setType} formatLabel={capFirst}
                />
                <FilterDropdown
                  label="Zona" value={zone} options={ZONES}
                  onChange={setZone}
                  formatLabel={z => z === "todas" ? "Todas las zonas" : z}
                />
                <FilterDropdown
                  label="Ordenar" value={sort} options={SORT_OPTIONS.map(s => s.value)}
                  onChange={setSort}
                  formatLabel={v => SORT_OPTIONS.find(s => s.value === v)?.label || v}
                />
                {activeCount > 0 && (
                  <button className="props-clear-btn" onClick={clearAll}>
                    Limpiar
                  </button>
                )}
              </div>

              {/* View toggle — desktop */}
              <div className="view-toggle hide-mobile">
                <button className={`view-btn ${view === "grid" ? "view-btn--on" : ""}`} onClick={() => setView("grid")}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                    <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
                  </svg>
                </button>
                <button className={`view-btn ${view === "list" ? "view-btn--on" : ""}`} onClick={() => setView("list")}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
                    <line x1="8" y1="18" x2="21" y2="18"/>
                  </svg>
                </button>
              </div>

              {/* Mobile filter button */}
              <button className="mobile-filter-btn hide-desktop" onClick={() => setMobileSidebar(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
                </svg>
                Filtros
                {activeCount > 0 && <span className="mobile-filter-badge">{activeCount}</span>}
              </button>
            </div>
          </div>
        </div>

        {/* RESULTS */}
        <div className="container props-results">
          <div className="props-results__header">
            <p className="props-count">
              {loading ? "Buscando..." : (
                <><strong>{total || filtered.length}</strong> {(total || filtered.length) === 1 ? "propiedad" : "propiedades"}</>
              )}
            </p>
          </div>

          {loading ? (
            <div className="props-grid">
              {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton props-skeleton" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="props-empty">
              <div className="props-empty__icon">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
                  <path d="M9 21V12h6v9"/>
                </svg>
              </div>
              <h3 className="props-empty__title">Sin resultados</h3>
              <p className="props-empty__text">No encontramos propiedades con esos filtros.</p>
              <button className="btn btn-outline" onClick={clearAll}>Limpiar filtros</button>
            </div>
          ) : (
            <div className={`props-grid ${view === "list" ? "props-grid--list" : ""}`}>
              {filtered.map(p => (
                <PropertyCard key={p.id} property={p} size={view === "list" ? "large" : "normal"} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}