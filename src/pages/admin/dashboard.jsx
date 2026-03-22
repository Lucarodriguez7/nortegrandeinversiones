import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabaseClient"
import { Link, NavLink } from "react-router-dom"
import {
  Plus, LogOut, BedDouble, Bath, Maximize, Trash2,
  Eye, Mail, LayoutDashboard, Building2, BarChart3,
  Edit, Search, X, Copy
} from "lucide-react"

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Cormorant+Garamond:wght@300;400&display=swap');
  .db-root{display:flex;min-height:100vh;background:#050e08;font-family:'Outfit',sans-serif;color:rgba(255,255,255,0.87);}
  .db-sidebar{width:220px;min-width:220px;background:rgba(255,255,255,0.03);border-right:1px solid rgba(34,197,94,0.12);display:flex;flex-direction:column;justify-content:space-between;}
  .db-logo{padding:28px 24px 24px;border-bottom:1px solid rgba(34,197,94,0.1);font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:400;letter-spacing:0.04em;color:rgba(255,255,255,0.9);display:flex;align-items:center;gap:10px;}
  .db-logo-dot{width:8px;height:8px;background:#22c55e;border-radius:50%;box-shadow:0 0 8px rgba(34,197,94,0.8);}
  .db-nav{padding:16px 12px;display:flex;flex-direction:column;gap:4px;}
  .db-nav-link{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:400;color:rgba(255,255,255,0.45);text-decoration:none;transition:all 0.2s;cursor:pointer;border:none;background:none;width:100%;text-align:left;font-family:'Outfit',sans-serif;}
  .db-nav-link:hover{color:rgba(255,255,255,0.85);background:rgba(255,255,255,0.05);}
  .db-nav-link.active{color:#22c55e;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.2);}
  .db-nav-badge{margin-left:auto;background:#22c55e;color:#050e08;font-size:10px;font-weight:600;padding:2px 7px;border-radius:99px;}
  .db-pulse{margin-left:4px;width:6px;height:6px;background:#22c55e;border-radius:50%;animation:dbpulse 1.5s infinite;}
  @keyframes dbpulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.3)}}
  .db-logout{padding:16px 12px;border-top:1px solid rgba(34,197,94,0.1);}
  .db-content{flex:1;padding:36px 40px;overflow-y:auto;}
  .db-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:32px;}
  .db-title{font-family:'Cormorant Garamond',serif;font-size:32px;font-weight:300;letter-spacing:0.02em;color:rgba(255,255,255,0.92);margin:0;}
  .db-btn-new{display:flex;align-items:center;gap:8px;background:linear-gradient(135deg,#16a34a,#22c55e);color:#fff;border:none;border-radius:10px;padding:10px 18px;font-family:'Outfit',sans-serif;font-size:13px;font-weight:500;cursor:pointer;text-decoration:none;box-shadow:0 4px 20px rgba(34,197,94,0.25);transition:all 0.2s;}
  .db-btn-new:hover{transform:translateY(-1px);box-shadow:0 8px 28px rgba(34,197,94,0.35);}
  .db-metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:32px;}
  .db-metric{background:rgba(255,255,255,0.03);border:1px solid rgba(34,197,94,0.12);border-radius:16px;padding:24px;position:relative;overflow:hidden;transition:border-color 0.2s,transform 0.2s;}
  .db-metric:hover{border-color:rgba(34,197,94,0.3);transform:translateY(-2px);}
  .db-metric::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(34,197,94,0.5),transparent);}
  .db-metric-label{font-size:11px;font-weight:400;color:rgba(255,255,255,0.35);letter-spacing:0.1em;text-transform:uppercase;margin-bottom:10px;}
  .db-metric-value{font-size:36px;font-weight:600;color:rgba(255,255,255,0.92);line-height:1;}
  .db-metric-accent{color:#22c55e;}
  .db-metric-glow{position:absolute;bottom:-20px;right:-20px;width:80px;height:80px;background:radial-gradient(circle,rgba(34,197,94,0.15),transparent 70%);pointer-events:none;}
  .db-search-wrap{position:relative;width:380px;margin-bottom:20px;}
  .db-search-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:rgba(255,255,255,0.25);pointer-events:none;display:flex;}
  .db-search{width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:11px 38px 11px 40px;font-family:'Outfit',sans-serif;font-size:13px;color:rgba(255,255,255,0.8);outline:none;transition:border-color 0.2s,background 0.2s;box-sizing:border-box;}
  .db-search::placeholder{color:rgba(255,255,255,0.2);}
  .db-search:focus{border-color:rgba(34,197,94,0.4);background:rgba(34,197,94,0.05);}
  .db-search-clear{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;color:rgba(255,255,255,0.3);cursor:pointer;padding:0;display:flex;align-items:center;}
  .db-search-clear:hover{color:rgba(255,255,255,0.7);}
  .db-table-wrap{background:rgba(255,255,255,0.02);border:1px solid rgba(34,197,94,0.1);border-radius:16px;overflow:hidden;}
  .db-table{width:100%;border-collapse:collapse;}
  .db-table thead tr{background:rgba(34,197,94,0.05);border-bottom:1px solid rgba(34,197,94,0.1);}
  .db-table thead th{padding:14px 20px;text-align:left;font-size:11px;font-weight:500;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.3);}
  .db-table thead th:last-child{text-align:right;}
  .db-table tbody tr{border-bottom:1px solid rgba(255,255,255,0.04);transition:background 0.15s;}
  .db-table tbody tr:last-child{border-bottom:none;}
  .db-table tbody tr:hover{background:rgba(34,197,94,0.04);}
  .db-table td{padding:14px 20px;font-size:13px;vertical-align:middle;}
  .db-prop-img{width:72px;height:50px;object-fit:cover;border-radius:8px;border:1px solid rgba(255,255,255,0.08);}
  .db-prop-title{font-weight:500;color:rgba(255,255,255,0.85);font-size:13px;}
  .db-prop-city{font-size:11px;color:rgba(255,255,255,0.3);margin-top:2px;}
  .db-price{font-weight:600;color:#22c55e;font-size:13px;}
  .db-detail{display:flex;align-items:center;gap:6px;color:rgba(255,255,255,0.45);font-size:13px;}
  .db-actions{display:flex;justify-content:flex-end;gap:6px;}
  .db-action-btn{padding:7px;border-radius:8px;border:none;background:rgba(255,255,255,0.05);color:rgba(255,255,255,0.45);cursor:pointer;display:flex;align-items:center;text-decoration:none;transition:all 0.15s;}
  .db-action-btn:hover{background:rgba(34,197,94,0.15);color:#22c55e;}
  .db-action-btn.danger:hover{background:rgba(239,68,68,0.15);color:#ef4444;}
  .db-action-btn.edit:hover{background:rgba(59,130,246,0.15);color:#60a5fa;}
  .db-modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:50;}
  .db-modal{background:#0d1f14;border:1px solid rgba(34,197,94,0.2);border-radius:16px;padding:36px;width:400px;box-shadow:0 32px 80px rgba(0,0,0,0.6);}
  .db-modal h2{font-size:18px;font-weight:500;margin:0 0 8px;color:rgba(255,255,255,0.9);}
  .db-modal p{font-size:13px;color:rgba(255,255,255,0.4);margin:0 0 28px;}
  .db-modal-btns{display:flex;justify-content:flex-end;gap:10px;}
  .db-modal-cancel{padding:10px 18px;border-radius:8px;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.1);color:rgba(255,255,255,0.6);font-family:'Outfit',sans-serif;font-size:13px;cursor:pointer;transition:background 0.15s;}
  .db-modal-cancel:hover{background:rgba(255,255,255,0.12);}
  .db-modal-delete{padding:10px 18px;border-radius:8px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-family:'Outfit',sans-serif;font-size:13px;cursor:pointer;transition:all 0.15s;}
  .db-modal-delete:hover{background:rgba(239,68,68,0.25);}
  .db-empty{padding:60px;text-align:center;color:rgba(255,255,255,0.2);font-size:13px;}
`

export default function Dashboard() {
  const [properties, setProperties] = useState([])
  const [search, setSearch] = useState("")
  const [filteredProperties, setFilteredProperties] = useState([])
  const [totalVisits, setTotalVisits] = useState(0)
  const [totalLeads, setTotalLeads] = useState(0)
  const [conversion, setConversion] = useState(0)
  const [hasNewLeads, setHasNewLeads] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [propertyToDelete, setPropertyToDelete] = useState(null)

  const getImageUrl = (path) => {
    if (!path) return "https://images.unsplash.com/photo-1560518883-ce09059eeffa"
    const { data } = supabase.storage.from("properties").getPublicUrl(path)
    return data.publicUrl
  }

  const getFirstImage = (property) => {
    try {
      if (!property.images) return null
      const parsed = JSON.parse(property.images)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed[0]
      return null
    } catch { return null }
  }

  const loadData = async (firstLoad = false) => {
    if (firstLoad) setLoading(true)
    const { data: propertiesData } = await supabase.from("properties").select("*").order("id", { ascending: false })
    setProperties(propertiesData || [])
    setFilteredProperties(propertiesData || [])
    const { data: visits } = await supabase.from("events").select("device_id").eq("event_type", "site_visit")
    const uniqueVisits = new Set((visits || []).map(v => v.device_id)).size
    setTotalVisits(uniqueVisits)
    const { count: leadsCount } = await supabase.from("leads").select("*", { count: "exact", head: true })
    if (totalLeads !== 0 && leadsCount > totalLeads) setHasNewLeads(true)
    setTotalLeads(leadsCount || 0)
    if (uniqueVisits > 0) setConversion(Math.round((leadsCount / uniqueVisits) * 100))
    setLoading(false)
  }

  useEffect(() => {
    const q = search.toLowerCase()
    setFilteredProperties(properties.filter(p =>
      p.title?.toLowerCase().includes(q) ||
      p.city?.toLowerCase().includes(q) ||
      p.operation?.toLowerCase().includes(q)
    ))
  }, [search, properties])

  useEffect(() => {
    loadData(true)
    const interval = setInterval(() => loadData(), 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const channel = supabase.channel("realtime-leads")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "leads" }, () => {
        setHasNewLeads(true)
        setTotalLeads(prev => prev + 1)
      }).subscribe()
    return () => supabase.removeChannel(channel)
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = "/admin/login"
  }

  const openDeleteModal = (property) => { setPropertyToDelete(property); setShowDeleteModal(true) }

  const confirmDelete = async () => {
    if (!propertyToDelete) return
    await supabase.from("events").delete().eq("property_id", propertyToDelete.id)
    const { error } = await supabase.from("properties").delete().eq("id", propertyToDelete.id)
    if (error) { alert("No se pudo borrar la propiedad"); return }
    setProperties(prev => prev.filter(p => p.id !== propertyToDelete.id))
    setShowDeleteModal(false)
    setPropertyToDelete(null)
  }

  const duplicateProperty = async (property) => {
    const { id, created_At, ...rest } = property
    const { data } = await supabase.from("properties").insert([{ ...rest, title: property.title + " (copia)" }]).select()
    if (data) setProperties(prev => [data[0], ...prev])
  }

  return (
    <>
      <style>{css}</style>
      <div className="db-root">

        {/* SIDEBAR */}
        <div className="db-sidebar">
          <div>
            <div className="db-logo">
              <div className="db-logo-dot" />
              CRM Inmobiliario
            </div>
            <nav className="db-nav">
              <NavLink to="/admin/dashboard" className={({ isActive }) => `db-nav-link${isActive ? " active" : ""}`}>
                <LayoutDashboard size={16} /> Dashboard
              </NavLink>
              <Link to="/admin/new" className="db-nav-link">
                <Plus size={16} /> Nueva propiedad
              </Link>
              <Link to="/admin/properties" className="db-nav-link">
                <Building2 size={16} /> Propiedades
              </Link>
              <Link to="/admin/leads" onClick={() => setHasNewLeads(false)} className="db-nav-link">
                <Mail size={16} /> Leads
                {totalLeads > 0 && <span className="db-nav-badge">{totalLeads}</span>}
                {hasNewLeads && <span className="db-pulse" />}
              </Link>
              <Link to="/admin/insights" className="db-nav-link">
                <BarChart3 size={16} /> Insights
              </Link>
            </nav>
          </div>
          <div className="db-logout">
            <button onClick={handleLogout} className="db-nav-link">
              <LogOut size={16} /> Cerrar sesión
            </button>
          </div>
        </div>

        {/* CONTENT */}
        <div className="db-content">
          <div className="db-header">
            <h1 className="db-title">Organizá tus propiedades</h1>
            <Link to="/admin/new" className="db-btn-new">
              <Plus size={15} /> Nueva propiedad
            </Link>
          </div>

          <div className="db-metrics">
            {[
              { label: "Propiedades", value: properties.length },
              { label: "Visitas únicas", value: totalVisits },
              { label: "Leads", value: totalLeads },
              { label: "Conversión", value: `${conversion}%`, accent: true },
            ].map((m, i) => (
              <div className="db-metric" key={i}>
                <div className="db-metric-label">{m.label}</div>
                <div className={`db-metric-value${m.accent ? " db-metric-accent" : ""}`}>{m.value}</div>
                <div className="db-metric-glow" />
              </div>
            ))}
          </div>

          <div className="db-search-wrap">
            <span className="db-search-icon"><Search size={15} /></span>
            <input
              className="db-search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar propiedades..."
            />
            {search && (
              <button className="db-search-clear" onClick={() => setSearch("")}>
                <X size={14} />
              </button>
            )}
          </div>

          <div className="db-table-wrap">
            <table className="db-table">
              <thead>
                <tr>
                  <th>Propiedad</th>
                  <th>Precio</th>
                  <th>Dorm</th>
                  <th>Baños</th>
                  <th>m²</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredProperties.length === 0 && !loading && (
                  <tr><td colSpan={6}><div className="db-empty">No hay propiedades cargadas</div></td></tr>
                )}
                {filteredProperties.map(property => {
                  const image = getImageUrl(getFirstImage(property))
                  return (
                    <tr key={property.id}>
                      <td>
                        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                          <img src={image} className="db-prop-img" alt="" />
                          <div>
                            <div className="db-prop-title">{property.title}</div>
                            <div className="db-prop-city">{property.city}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="db-price">${Number(property.price).toLocaleString()}</span></td>
                      <td><div className="db-detail"><BedDouble size={14} />{property.bedrooms}</div></td>
                      <td><div className="db-detail"><Bath size={14} />{property.bathrooms}</div></td>
                      <td><div className="db-detail"><Maximize size={14} />{property.area}</div></td>
                      <td>
                        <div className="db-actions">
                          <a href={`/propiedades/${property.id}`} target="_blank" className="db-action-btn"><Eye size={15} /></a>
                          <Link to={`/admin/edit/${property.id}`} className="db-action-btn edit"><Edit size={15} /></Link>
                          <button onClick={() => duplicateProperty(property)} className="db-action-btn"><Copy size={15} /></button>
                          <button onClick={() => openDeleteModal(property)} className="db-action-btn danger"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {showDeleteModal && (
          <div className="db-modal-overlay">
            <div className="db-modal">
              <h2>Eliminar propiedad</h2>
              <p>Esta acción no se puede deshacer.</p>
              <div className="db-modal-btns">
                <button className="db-modal-cancel" onClick={() => setShowDeleteModal(false)}>Cancelar</button>
                <button className="db-modal-delete" onClick={confirmDelete}>Eliminar</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}