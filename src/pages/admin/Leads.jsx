import { useEffect, useState, useRef } from "react"
import { supabase } from "../../lib/supabaseClient"
import { Link, NavLink } from "react-router-dom"
import {
  LayoutDashboard, Building2, Mail, BarChart3, Plus, LogOut,
  Star, User, Phone, ArrowUpDown, Search, Filter
} from "lucide-react"

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Cormorant+Garamond:wght@300;400&display=swap');
  *{box-sizing:border-box;}
  .lds-root{display:flex;min-height:100vh;background:#050e08;font-family:'Outfit',sans-serif;color:rgba(255,255,255,0.87);}

  /* SIDEBAR */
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

  /* CONTENT */
  .lds-content{flex:1;padding:36px 40px;overflow-y:auto;}
  .lds-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px;}
  .lds-title{font-family:'Cormorant Garamond',serif;font-size:32px;font-weight:300;letter-spacing:0.02em;color:rgba(255,255,255,0.92);margin:0 0 4px;}
  .lds-subtitle{font-size:12px;color:rgba(255,255,255,0.3);letter-spacing:0.06em;}
  .lds-count{background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.2);color:#22c55e;font-size:12px;font-weight:500;padding:6px 14px;border-radius:8px;}

  /* FILTERS */
  .lds-filters{display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap;}
  .lds-search-wrap{position:relative;flex:1;min-width:200px;max-width:340px;}
  .lds-search-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:rgba(255,255,255,0.25);pointer-events:none;display:flex;}
  .lds-search{width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:10px 12px 10px 36px;font-family:'Outfit',sans-serif;font-size:13px;color:rgba(255,255,255,0.8);outline:none;transition:border-color 0.2s;box-sizing:border-box;}
  .lds-search::placeholder{color:rgba(255,255,255,0.2);}
  .lds-search:focus{border-color:rgba(34,197,94,0.4);background:rgba(34,197,94,0.04);}
  .lds-filter-btn{padding:10px 16px;border-radius:10px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.04);color:rgba(255,255,255,0.45);font-family:'Outfit',sans-serif;font-size:12px;cursor:pointer;transition:all 0.2s;white-space:nowrap;}
  .lds-filter-btn:hover{border-color:rgba(34,197,94,0.3);color:rgba(255,255,255,0.8);}
  .lds-filter-btn.active{border-color:rgba(34,197,94,0.5);background:rgba(34,197,94,0.1);color:#22c55e;}

  /* TABLE */
  .lds-table-wrap{background:rgba(255,255,255,0.02);border:1px solid rgba(34,197,94,0.1);border-radius:16px;overflow:hidden;}
  .lds-table{width:100%;border-collapse:collapse;min-width:900px;}
  .lds-table thead tr{background:rgba(34,197,94,0.05);border-bottom:1px solid rgba(34,197,94,0.1);}
  .lds-table thead th{padding:13px 16px;text-align:left;font-size:10px;font-weight:500;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.3);}
  .lds-table tbody tr{border-bottom:1px solid rgba(255,255,255,0.04);transition:background 0.15s;}
  .lds-table tbody tr:last-child{border-bottom:none;}
  .lds-table tbody tr:hover{background:rgba(34,197,94,0.03);}
  .lds-table tbody tr.new-lead{background:rgba(34,197,94,0.07);border-left:2px solid #22c55e;}
  .lds-table td{padding:13px 16px;font-size:12px;vertical-align:middle;}

  /* LEAD AVATAR */
  .lds-avatar{width:34px;height:34px;border-radius:50%;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.2);display:flex;align-items:center;justify-content:center;color:#22c55e;flex-shrink:0;}
  .lds-name{font-weight:500;color:rgba(255,255,255,0.85);font-size:13px;}
  .lds-new-badge{display:inline-block;background:#22c55e;color:#050e08;font-size:9px;font-weight:700;padding:2px 6px;border-radius:4px;margin-left:6px;vertical-align:middle;}

  /* LINKS */
  .lds-link{color:rgba(255,255,255,0.45);text-decoration:none;font-size:12px;display:flex;align-items:center;gap:5px;transition:color 0.15s;}
  .lds-link:hover{color:#22c55e;}

  /* WA BUTTON */
  .lds-wa-btn{padding:5px 12px;border-radius:6px;border:none;background:rgba(34,197,94,0.15);color:#22c55e;font-family:'Outfit',sans-serif;font-size:11px;font-weight:500;cursor:pointer;transition:all 0.15s;white-space:nowrap;}
  .lds-wa-btn:hover{background:rgba(34,197,94,0.3);}

  /* STATUS SELECT */
  .lds-status{padding:5px 10px;border-radius:6px;border:1px solid;font-family:'Outfit',sans-serif;font-size:11px;cursor:pointer;outline:none;background:transparent;transition:all 0.15s;}

  /* SUBJECT TAG */
  .lds-tag{display:inline-block;padding:3px 8px;border-radius:5px;background:rgba(96,165,250,0.1);color:#60a5fa;font-size:11px;}

  /* PROPERTY TAG */
  .lds-prop-tag{display:inline-block;padding:3px 8px;border-radius:5px;background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.5);font-size:11px;}

  /* STAR */
  .lds-star{background:none;border:none;cursor:pointer;padding:4px;color:rgba(255,255,255,0.2);transition:color 0.15s;display:flex;align-items:center;}
  .lds-star:hover{color:#facc15;}
  .lds-star.active{color:#facc15;}

  /* TIME */
  .lds-time{font-size:11px;color:rgba(255,255,255,0.2);white-space:nowrap;}

  /* MSG */
  .lds-msg{max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:rgba(255,255,255,0.4);font-size:11px;}

  /* PAGINATION */
  .lds-pagination{display:flex;align-items:center;justify-content:center;gap:8px;padding:20px;}
  .lds-page-btn{padding:6px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.04);color:rgba(255,255,255,0.45);font-family:'Outfit',sans-serif;font-size:12px;cursor:pointer;transition:all 0.15s;}
  .lds-page-btn:hover:not(:disabled){border-color:rgba(34,197,94,0.3);color:#22c55e;}
  .lds-page-btn.active{border-color:rgba(34,197,94,0.5);background:rgba(34,197,94,0.1);color:#22c55e;}
  .lds-page-btn:disabled{opacity:0.3;cursor:not-allowed;}

  /* EMPTY */
  .lds-empty{padding:60px;text-align:center;color:rgba(255,255,255,0.2);font-size:13px;}

  /* OVERFLOW */
  .lds-table-scroll{overflow-x:auto;}
`

const STATUS_STYLES = {
  pendiente:  { color:"#fb923c", borderColor:"rgba(251,146,60,0.3)",  background:"rgba(251,146,60,0.08)"  },
  contactado: { color:"#60a5fa", borderColor:"rgba(96,165,250,0.3)",  background:"rgba(96,165,250,0.08)"  },
  cerrado:    { color:"#22c55e", borderColor:"rgba(34,197,94,0.3)",   background:"rgba(34,197,94,0.08)"   },
  muerto:     { color:"#f87171", borderColor:"rgba(248,113,113,0.3)", background:"rgba(248,113,113,0.08)" },
}

const STATUS_LABELS = ["todos", "pendiente", "contactado", "cerrado", "muerto"]
const PER_PAGE = 20

export default function Leads() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("todos")
  const [page, setPage] = useState(1)
  const [newLeadIds, setNewLeadIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("newLeads") || "[]") } catch { return [] }
  })
  const [totalLeads, setTotalLeads] = useState(0)
  const [hasNewLeads, setHasNewLeads] = useState(false)
  const notifSound = useRef(null)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = "/admin/login"
  }

  useEffect(() => {
    notifSound.current = new Audio("/notification.mp3")
  }, [])

  useEffect(() => {
    if (Notification.permission !== "granted") Notification.requestPermission()
  }, [])

  useEffect(() => {
    localStorage.setItem("newLeads", JSON.stringify(newLeadIds))
  }, [newLeadIds])

  const showNotification = (lead) => {
    notifSound.current?.play().catch(() => {})
    if (Notification.permission === "granted") {
      const n = new Notification("Nuevo lead 🔔", { body: `${lead.name} consultó` })
      n.onclick = () => window.focus()
    }
  }

  useEffect(() => {
    async function loadLeads() {
      const { data, error } = await supabase
        .from("leads")
        .select("id,name,email,phone,important,status,created_at,message,properties(title)")
        .order("created_at", { ascending: false })
      if (!error) {
        setLeads(data || [])
        setTotalLeads(data?.length || 0)
      }
      setLoading(false)
    }
    loadLeads()

    const channel = supabase.channel("realtime-leads-page")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "leads" }, (payload) => {
        const lead = payload.new
        showNotification(lead)
        setLeads(prev => prev.find(l => l.id === lead.id) ? prev : [lead, ...prev])
        setNewLeadIds(prev => prev.includes(lead.id) ? prev : [...prev, lead.id])
        setTotalLeads(prev => prev + 1)
        setHasNewLeads(true)
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  const parseMessage = (msg) => {
    if (!msg) return { subject: "-", message: "-" }
    const parts = msg.split(" - ")
    return { subject: parts[0] || "-", message: parts.slice(1).join(" - ") || "-" }
  }

  const updateStatus = async (id, status) => {
    setLeads(leads.map(l => l.id === id ? { ...l, status } : l))
    await supabase.from("leads").update({ status }).eq("id", id)
  }

  const toggleImportant = async (id, important) => {
    setLeads(leads.map(l => l.id === id ? { ...l, important: !important } : l))
    await supabase.from("leads").update({ important: !important }).eq("id", id)
  }

  const openWhatsApp = (lead) => {
    const phone = lead.phone?.replace(/\D/g, "") || ""
    const { message } = parseMessage(lead.message)
    const text = `Hola ${lead.name}! Vi tu consulta: "${message}".`
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank")
  }

  const markAsSeen = (id) => setNewLeadIds(prev => prev.filter(l => l !== id))

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime()
    if (diff <= 0) return "Ahora"
    const m = Math.floor(diff / 60000)
    if (m < 60) return `${m}m`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h`
    return `${Math.floor(h / 24)}d`
  }

  const filtered = leads.filter(l => {
    const q = search.toLowerCase()
    const matchSearch = l.name?.toLowerCase().includes(q) || l.email?.toLowerCase().includes(q) || l.phone?.toLowerCase().includes(q)
    const matchStatus = statusFilter === "todos" || l.status === statusFilter
    return matchSearch && matchStatus
  })

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <>
      <style>{css}</style>
      <div className="lds-root">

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
              <NavLink to="/admin/leads" onClick={() => setHasNewLeads(false)} className={({ isActive }) => `db-nav-link${isActive ? " active" : ""}`}>
                <Mail size={16} /> Leads
                {totalLeads > 0 && <span className="db-nav-badge">{totalLeads}</span>}
                {hasNewLeads && <span className="db-pulse" />}
              </NavLink>
              <NavLink to="/admin/insights" className={({ isActive }) => `db-nav-link${isActive ? " active" : ""}`}>
                <BarChart3 size={16} /> Insights
              </NavLink>
            </nav>
          </div>
          <div className="db-logout">
            <button onClick={handleLogout} className="db-nav-link">
              <LogOut size={16} /> Cerrar sesión
            </button>
          </div>
        </div>

        {/* CONTENT */}
        <div className="lds-content">
          <div className="lds-header">
            <div>
              <h1 className="lds-title">Leads</h1>
              <p className="lds-subtitle">{filtered.length} contactos en total</p>
            </div>
            <span className="lds-count">{filtered.length} leads</span>
          </div>

          {/* FILTERS */}
          <div className="lds-filters">
            <div className="lds-search-wrap">
              <span className="lds-search-icon"><Search size={14} /></span>
              <input
                className="lds-search"
                placeholder="Buscar lead..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
              />
            </div>
            {STATUS_LABELS.map(s => (
              <button
                key={s}
                className={`lds-filter-btn${statusFilter === s ? " active" : ""}`}
                onClick={() => { setStatusFilter(s); setPage(1) }}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {/* TABLE */}
          <div className="lds-table-wrap">
            <div className="lds-table-scroll">
              <table className="lds-table">
                <thead>
                  <tr>
                    <th style={{ width:40 }}></th>
                    <th>Lead</th>
                    <th>Contacto</th>
                    <th>WhatsApp</th>
                    <th>Motivo</th>
                    <th>Mensaje</th>
                    <th>Propiedad</th>
                    <th>Estado</th>
                    <th>Hace</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={9}>
                        <div className="lds-empty">Cargando leads...</div>
                      </td>
                    </tr>
                  )}
                  {!loading && paginated.length === 0 && (
                    <tr>
                      <td colSpan={9}>
                        <div className="lds-empty">No hay leads con ese filtro</div>
                      </td>
                    </tr>
                  )}
                  {paginated.map(lead => {
                    const isNew = newLeadIds.includes(lead.id)
                    const parsed = parseMessage(lead.message)
                    const sStyle = STATUS_STYLES[lead.status] || STATUS_STYLES.pendiente
                    return (
                      <tr
                        key={lead.id}
                        className={isNew ? "new-lead" : ""}
                        onMouseEnter={() => isNew && markAsSeen(lead.id)}
                      >
                        {/* STAR */}
                        <td>
                          <button
                            className={`lds-star${lead.important ? " active" : ""}`}
                            onClick={() => toggleImportant(lead.id, lead.important)}
                          >
                            <Star size={15} fill={lead.important ? "currentColor" : "none"} />
                          </button>
                        </td>

                        {/* NAME */}
                        <td>
                          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                            <div className="lds-avatar"><User size={14} /></div>
                            <div>
                              <div className="lds-name">
                                {lead.name}
                                {isNew && <span className="lds-new-badge">NUEVO</span>}
                              </div>
                              <div style={{ fontSize:11, color:"rgba(255,255,255,0.25)" }}>{lead.email}</div>
                            </div>
                          </div>
                        </td>

                        {/* CONTACT */}
                        <td>
                          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
                            <a href={`mailto:${lead.email}`} className="lds-link">
                              <Mail size={11} /> {lead.email}
                            </a>
                            <a href={`tel:${lead.phone}`} className="lds-link">
                              <Phone size={11} /> {lead.phone}
                            </a>
                          </div>
                        </td>

                        {/* WA */}
                        <td>
                          <button className="lds-wa-btn" onClick={() => openWhatsApp(lead)}>
                            WhatsApp
                          </button>
                        </td>

                        {/* SUBJECT */}
                        <td>
                          <span className="lds-tag">{parsed.subject}</span>
                        </td>

                        {/* MESSAGE */}
                        <td>
                          <div className="lds-msg" title={parsed.message}>{parsed.message}</div>
                        </td>

                        {/* PROPERTY */}
                        <td>
                          <span className="lds-prop-tag">{lead.properties?.title || "-"}</span>
                        </td>

                        {/* STATUS */}
                        <td>
                          <select
                            className="lds-status"
                            value={lead.status || "pendiente"}
                            onChange={e => updateStatus(lead.id, e.target.value)}
                            style={sStyle}
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="contactado">Contactado</option>
                            <option value="cerrado">Cerrado</option>
                            <option value="muerto">Muerto</option>
                          </select>
                        </td>

                        {/* TIME */}
                        <td>
                          <span className="lds-time">{isNew ? "Ahora" : timeAgo(lead.created_at)}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="lds-pagination">
                <button className="lds-page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Anterior</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} className={`lds-page-btn${page === p ? " active" : ""}`} onClick={() => setPage(p)}>{p}</button>
                ))}
                <button className="lds-page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Siguiente →</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}