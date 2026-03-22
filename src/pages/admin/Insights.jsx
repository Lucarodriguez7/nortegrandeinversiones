import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabaseClient"
import { Link, NavLink } from "react-router-dom"
import {
  LayoutDashboard, Building2, Mail, BarChart3, Plus,
  LogOut, TrendingUp, TrendingDown, Eye, MessageCircle,
  Users, Home, ArrowLeft
} from "lucide-react"
import {
  ResponsiveContainer, LineChart, Line, CartesianGrid,
  XAxis, YAxis, Tooltip, AreaChart, Area,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from "recharts"

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Cormorant+Garamond:wght@300;400&display=swap');
  *{box-sizing:border-box;}
  .ins-root{display:flex;min-height:100vh;background:#050e08;font-family:'Outfit',sans-serif;color:rgba(255,255,255,0.87);}

  /* SIDEBAR */
  .db-sidebar{width:220px;min-width:220px;background:rgba(255,255,255,0.03);border-right:1px solid rgba(34,197,94,0.12);display:flex;flex-direction:column;justify-content:space-between;}
  .db-logo{padding:28px 24px 24px;border-bottom:1px solid rgba(34,197,94,0.1);font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:400;letter-spacing:0.04em;color:rgba(255,255,255,0.9);display:flex;align-items:center;gap:10px;}
  .db-logo-dot{width:8px;height:8px;background:#22c55e;border-radius:50%;box-shadow:0 0 8px rgba(34,197,94,0.8);}
  .db-nav{padding:16px 12px;display:flex;flex-direction:column;gap:4px;}
  .db-nav-link{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:400;color:rgba(255,255,255,0.45);text-decoration:none;transition:all 0.2s;cursor:pointer;border:none;background:none;width:100%;text-align:left;font-family:'Outfit',sans-serif;}
  .db-nav-link:hover{color:rgba(255,255,255,0.85);background:rgba(255,255,255,0.05);}
  .db-nav-link.active{color:#22c55e;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.2);}
  .db-logout{padding:16px 12px;border-top:1px solid rgba(34,197,94,0.1);}

  /* CONTENT */
  .ins-content{flex:1;padding:36px 40px;overflow-y:auto;}
  .ins-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px;}
  .ins-title{font-family:'Cormorant Garamond',serif;font-size:32px;font-weight:300;letter-spacing:0.02em;color:rgba(255,255,255,0.92);margin:0 0 4px;}
  .ins-subtitle{font-size:12px;color:rgba(255,255,255,0.3);letter-spacing:0.06em;text-transform:uppercase;}

  /* DATE FILTER */
  .ins-filters{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:28px;}
  .ins-preset-btn{padding:7px 16px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.04);color:rgba(255,255,255,0.45);font-family:'Outfit',sans-serif;font-size:12px;cursor:pointer;transition:all 0.2s;}
  .ins-preset-btn:hover{border-color:rgba(34,197,94,0.3);color:rgba(255,255,255,0.8);}
  .ins-preset-btn.active{border-color:rgba(34,197,94,0.5);background:rgba(34,197,94,0.1);color:#22c55e;}
  .ins-date-input{padding:7px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.04);color:rgba(255,255,255,0.6);font-family:'Outfit',sans-serif;font-size:12px;outline:none;transition:border-color 0.2s;}
  .ins-date-input:focus{border-color:rgba(34,197,94,0.4);}
  .ins-date-input::-webkit-calendar-picker-indicator{filter:invert(0.5);}
  .ins-date-sep{color:rgba(255,255,255,0.2);font-size:12px;}

  /* KPI GRID */
  .ins-kpis{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin-bottom:28px;}
  .ins-kpi{background:rgba(255,255,255,0.03);border:1px solid rgba(34,197,94,0.1);border-radius:14px;padding:20px 18px;position:relative;overflow:hidden;transition:border-color 0.2s,transform 0.2s;}
  .ins-kpi:hover{border-color:rgba(34,197,94,0.25);transform:translateY(-2px);}
  .ins-kpi::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(34,197,94,0.4),transparent);}
  .ins-kpi-label{font-size:10px;color:rgba(255,255,255,0.3);letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;}
  .ins-kpi-value{font-size:26px;font-weight:600;color:rgba(255,255,255,0.9);line-height:1;}
  .ins-kpi-value.green{color:#22c55e;}
  .ins-kpi-trend{display:flex;align-items:center;gap:4px;margin-top:6px;font-size:11px;}
  .ins-kpi-trend.up{color:#22c55e;}
  .ins-kpi-trend.down{color:#f87171;}
  .ins-kpi-glow{position:absolute;bottom:-16px;right:-16px;width:60px;height:60px;background:radial-gradient(circle,rgba(34,197,94,0.12),transparent 70%);pointer-events:none;}

  /* CHARTS */
  .ins-grid-2{display:grid;grid-template-columns:2fr 1fr;gap:20px;margin-bottom:20px;}
  .ins-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-bottom:20px;}
  .ins-card{background:rgba(255,255,255,0.02);border:1px solid rgba(34,197,94,0.1);border-radius:16px;padding:24px;}
  .ins-card-title{font-size:13px;font-weight:500;color:rgba(255,255,255,0.7);margin:0 0 20px;letter-spacing:0.02em;}
  .ins-card-title span{font-size:11px;color:rgba(255,255,255,0.25);font-weight:400;margin-left:8px;}

  /* TOOLTIP */
  .ins-tooltip{background:#0d1f14;border:1px solid rgba(34,197,94,0.25);border-radius:10px;padding:10px 14px;font-family:'Outfit',sans-serif;font-size:12px;color:rgba(255,255,255,0.8);}

  /* PROPERTY LIST */
  .ins-prop-row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.04);}
  .ins-prop-row:last-child{border-bottom:none;}
  .ins-prop-name{font-size:12px;color:rgba(255,255,255,0.65);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-right:12px;}
  .ins-prop-bar-wrap{width:100px;height:4px;background:rgba(255,255,255,0.06);border-radius:99px;margin-right:12px;}
  .ins-prop-bar{height:4px;background:linear-gradient(90deg,#16a34a,#22c55e);border-radius:99px;}
  .ins-prop-val{font-size:12px;font-weight:600;color:#22c55e;min-width:28px;text-align:right;}

  /* ACTIVITY */
  .ins-activity-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.04);}
  .ins-activity-row:last-child{border-bottom:none;}
  .ins-activity-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0;}
  .ins-activity-text{font-size:12px;color:rgba(255,255,255,0.55);flex:1;}
  .ins-activity-time{font-size:11px;color:rgba(255,255,255,0.2);}

  /* FUNNEL */
  .ins-funnel-row{display:flex;align-items:center;gap:14px;margin-bottom:14px;}
  .ins-funnel-label{font-size:12px;color:rgba(255,255,255,0.5);width:80px;text-align:right;}
  .ins-funnel-bar-wrap{flex:1;height:28px;background:rgba(255,255,255,0.04);border-radius:6px;overflow:hidden;}
  .ins-funnel-bar{height:100%;border-radius:6px;display:flex;align-items:center;padding-left:10px;font-size:12px;font-weight:600;color:#050e08;transition:width 0.6s cubic-bezier(0.16,1,0.3,1);}

  /* RECHARTS OVERRIDE */
  .recharts-cartesian-grid-horizontal line,
  .recharts-cartesian-grid-vertical line{stroke:rgba(255,255,255,0.06)!important;}
  .recharts-text{fill:rgba(255,255,255,0.3)!important;font-family:'Outfit',sans-serif!important;font-size:11px!important;}
  .recharts-legend-item-text{color:rgba(255,255,255,0.45)!important;font-family:'Outfit',sans-serif!important;font-size:12px!important;}
`

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="ins-tooltip">
      <div style={{ marginBottom: 6, color: "rgba(255,255,255,0.4)", fontSize: 11 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 500 }}>{p.name}: {p.value}</div>
      ))}
    </div>
  )
}

const GREENS = ["#22c55e", "#16a34a", "#4ade80", "#86efac", "#bbf7d0"]
const STATUS_COLORS = { nuevo: "#22c55e", contactado: "#60a5fa", espera: "#facc15", cerrado: "#4ade80", muerto: "#f87171", pendiente: "#fb923c" }

export default function Insights() {
  const [leads, setLeads] = useState([])
  const [properties, setProperties] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalLeads, setTotalLeads] = useState(0)
  const [hasNewLeads, setHasNewLeads] = useState(false)

  const [startDate, setStartDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 30)
    return d.toISOString().split("T")[0]
  })
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split("T")[0])
  const [activePreset, setActivePreset] = useState("30d")

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = "/admin/login"
  }

  const applyPreset = (preset) => {
    setActivePreset(preset)
    const now = new Date()
    const end = now.toISOString().split("T")[0]
    const start = new Date(now)
    if (preset === "7d") start.setDate(now.getDate() - 7)
    else if (preset === "30d") start.setDate(now.getDate() - 30)
    else if (preset === "90d") start.setDate(now.getDate() - 90)
    else if (preset === "año") start.setFullYear(now.getFullYear() - 1)
    setStartDate(start.toISOString().split("T")[0])
    setEndDate(end)
  }

  useEffect(() => {
    async function load() {
      const [{ data: l }, { data: p }, { data: e }, { count: lc }] = await Promise.all([
        supabase.from("leads").select("*,properties(title,city)"),
        supabase.from("properties").select("*"),
        supabase.from("events").select("*"),
        supabase.from("leads").select("*", { count: "exact", head: true })
      ])
      setLeads(l || [])
      setProperties(p || [])
      setEvents(e || [])
      setTotalLeads(lc || 0)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"100vh", background:"#050e08", color:"rgba(255,255,255,0.3)", fontFamily:"'Outfit',sans-serif" }}>
      Cargando insights...
    </div>
  )

  /* ── FILTROS ── */
  const inRange = (date) => {
    const d = new Date(date)
    return (!startDate || d >= new Date(startDate)) && (!endDate || d <= new Date(endDate + "T23:59:59"))
  }

  const fLeads = leads.filter(l => inRange(l.created_at))
  const fEvents = events.filter(e => inRange(e.created_at))
  const propMap = Object.fromEntries(properties.map(p => [p.id, p]))

  /* ── KPIs ── */
  const totalLeadsF = fLeads.length
  const newLeads = fLeads.filter(l => l.status === "nuevo" || l.status === "pendiente").length
  const closedLeads = fLeads.filter(l => l.status === "cerrado").length
  const convRate = totalLeadsF ? ((closedLeads / totalLeadsF) * 100).toFixed(1) : 0
  const totalViews = fEvents.filter(e => e.event_type === "property_view").length
  const waClicks = fEvents.filter(e => e.event_type === "whatsapp_click").length

  /* ── TRÁFICO DIARIO ── */
  const dayMap = {}
  fEvents.filter(e => e.event_type === "property_view").forEach(e => {
    const day = new Date(e.created_at).toLocaleDateString("es-AR", { day:"2-digit", month:"2-digit" })
    dayMap[day] = (dayMap[day] || 0) + 1
  })
  const leadDayMap = {}
  fLeads.forEach(l => {
    const day = new Date(l.created_at).toLocaleDateString("es-AR", { day:"2-digit", month:"2-digit" })
    leadDayMap[day] = (leadDayMap[day] || 0) + 1
  })
  const allDays = Array.from(new Set([...Object.keys(dayMap), ...Object.keys(leadDayMap)])).sort()
  const trafficData = allDays.map(day => ({ day, visitas: dayMap[day] || 0, leads: leadDayMap[day] || 0 }))

  /* ── ESTADOS ── */
  const statusMap = {}
  fLeads.forEach(l => { const s = l.status || "pendiente"; statusMap[s] = (statusMap[s] || 0) + 1 })
  const statusData = Object.entries(statusMap).map(([name, value]) => ({ name, value }))

  /* ── FUNNEL ── */
  const funnelRaw = [
    { stage: "Visitas", value: fEvents.filter(e => e.event_type === "property_view").length },
    { stage: "WhatsApp", value: fEvents.filter(e => e.event_type === "whatsapp_click").length },
    { stage: "Leads", value: fLeads.length },
    { stage: "Cerrados", value: closedLeads },
  ]
  const funnelMax = funnelRaw[0]?.value || 1

  /* ── POR PROPIEDAD ── */
  const propViews = {}, propLeads = {}, propWA = {}
  fEvents.filter(e => e.event_type === "property_view").forEach(e => {
    const t = propMap[e.property_id]?.title; if (!t) return
    propViews[t] = (propViews[t] || 0) + 1
  })
  fLeads.forEach(l => {
    const t = l.properties?.title; if (!t) return
    propLeads[t] = (propLeads[t] || 0) + 1
  })
  fEvents.filter(e => e.event_type === "whatsapp_click").forEach(e => {
    const t = propMap[e.property_id]?.title; if (!t) return
    propWA[t] = (propWA[t] || 0) + 1
  })
  const topViews = Object.entries(propViews).sort((a,b) => b[1]-a[1]).slice(0,5)
  const topLeads = Object.entries(propLeads).sort((a,b) => b[1]-a[1]).slice(0,5)
  const topWA    = Object.entries(propWA).sort((a,b) => b[1]-a[1]).slice(0,5)

  /* ── ACTIVIDAD RECIENTE ── */
  const activity = [
    ...fLeads.map(l => ({ text: `Nuevo lead — ${l.name}`, date: l.created_at, color: "#22c55e" })),
    ...fEvents.filter(e => e.event_type === "whatsapp_click").map(e => ({
      text: `WhatsApp — ${propMap[e.property_id]?.title || "propiedad"}`,
      date: e.created_at, color: "#60a5fa"
    })),
    ...fEvents.filter(e => e.event_type === "property_view").map(e => ({
      text: `Vista — ${propMap[e.property_id]?.title || "propiedad"}`,
      date: e.created_at, color: "#facc15"
    })),
  ].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 10)

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime()
    const m = Math.floor(diff / 60000)
    if (m < 60) return `${m}m`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h`
    return `${Math.floor(h / 24)}d`
  }

  /* ── OPERACIONES ── */
  const ventaCount = properties.filter(p => p.operation === "Venta").length
  const alqCount   = properties.filter(p => p.operation === "Alquiler").length
  const opData = [
    { name: "Venta", value: ventaCount },
    { name: "Alquiler", value: alqCount },
  ]

  return (
    <>
      <style>{css}</style>
      <div className="ins-root">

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
              <Link to="/admin/leads" className="db-nav-link">
                <Mail size={16} /> Leads
                {totalLeads > 0 && (
                  <span style={{ marginLeft:"auto", background:"#22c55e", color:"#050e08", fontSize:10, fontWeight:600, padding:"2px 7px", borderRadius:99 }}>
                    {totalLeads}
                  </span>
                )}
              </Link>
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
        <div className="ins-content">

          {/* HEADER */}
          <div className="ins-header">
            <div>
              <h1 className="ins-title">Insights</h1>
              <p className="ins-subtitle">Análisis de rendimiento</p>
            </div>
          </div>

          {/* FILTROS */}
          <div className="ins-filters">
            {["7d","30d","90d","año"].map(p => (
              <button key={p} className={`ins-preset-btn${activePreset === p ? " active" : ""}`} onClick={() => applyPreset(p)}>
                {p === "año" ? "Este año" : `Últimos ${p}`}
              </button>
            ))}
            <span className="ins-date-sep">—</span>
            <input type="date" className="ins-date-input" value={startDate}
              onChange={e => { setStartDate(e.target.value); setActivePreset("custom") }} />
            <span className="ins-date-sep">→</span>
            <input type="date" className="ins-date-input" value={endDate}
              onChange={e => { setEndDate(e.target.value); setActivePreset("custom") }} />
          </div>

          {/* KPIs */}
          <div className="ins-kpis">
            <div className="ins-kpi">
              <div className="ins-kpi-label">Leads</div>
              <div className="ins-kpi-value">{totalLeadsF}</div>
              <div className={`ins-kpi-trend ${totalLeadsF > 0 ? "up" : ""}`}>
                <TrendingUp size={11} /> totales en período
              </div>
              <div className="ins-kpi-glow" />
            </div>
            <div className="ins-kpi">
              <div className="ins-kpi-label">Nuevos</div>
              <div className="ins-kpi-value green">{newLeads}</div>
              <div className="ins-kpi-trend up"><TrendingUp size={11} /> sin contactar</div>
              <div className="ins-kpi-glow" />
            </div>
            <div className="ins-kpi">
              <div className="ins-kpi-label">Conversión</div>
              <div className="ins-kpi-value green">{convRate}%</div>
              <div className="ins-kpi-trend up"><TrendingUp size={11} /> leads cerrados</div>
              <div className="ins-kpi-glow" />
            </div>
            <div className="ins-kpi">
              <div className="ins-kpi-label">Visitas</div>
              <div className="ins-kpi-value">{totalViews}</div>
              <div className="ins-kpi-trend up"><Eye size={11} /> vistas de propiedades</div>
              <div className="ins-kpi-glow" />
            </div>
            <div className="ins-kpi">
              <div className="ins-kpi-label">WhatsApp</div>
              <div className="ins-kpi-value">{waClicks}</div>
              <div className="ins-kpi-trend up"><MessageCircle size={11} /> clicks directos</div>
              <div className="ins-kpi-glow" />
            </div>
            <div className="ins-kpi">
              <div className="ins-kpi-label">Propiedades</div>
              <div className="ins-kpi-value">{properties.length}</div>
              <div className="ins-kpi-trend up"><Home size={11} /> publicadas</div>
              <div className="ins-kpi-glow" />
            </div>
          </div>

          {/* TRÁFICO + PIE STATUS */}
          <div className="ins-grid-2">
            <div className="ins-card">
              <p className="ins-card-title">Tráfico y leads diarios <span>últimos {trafficData.length} días</span></p>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={trafficData}>
                  <defs>
                    <linearGradient id="gVisitas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="gLeads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" tick={{ fontSize:10 }} />
                  <YAxis tick={{ fontSize:10 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="visitas" stroke="#22c55e" strokeWidth={2} fill="url(#gVisitas)" name="Visitas" />
                  <Area type="monotone" dataKey="leads" stroke="#60a5fa" strokeWidth={2} fill="url(#gLeads)" name="Leads" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="ins-card">
              <p className="ins-card-title">Estado de leads</p>
              {statusData.length === 0 ? (
                <div style={{ textAlign:"center", color:"rgba(255,255,255,0.2)", paddingTop:60, fontSize:13 }}>Sin datos</div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={statusData} dataKey="value" cx="50%" cy="50%" outerRadius={80} innerRadius={40} paddingAngle={3}>
                      {statusData.map((entry, i) => (
                        <Cell key={i} fill={STATUS_COLORS[entry.name] || GREENS[i % GREENS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* FUNNEL + OPERACIONES */}
          <div className="ins-grid-2" style={{ marginBottom:20 }}>
            <div className="ins-card">
              <p className="ins-card-title">Embudo de conversión</p>
              {funnelRaw.map((f, i) => (
                <div className="ins-funnel-row" key={i}>
                  <span className="ins-funnel-label">{f.stage}</span>
                  <div className="ins-funnel-bar-wrap">
                    <div
                      className="ins-funnel-bar"
                      style={{
                        width: `${Math.max((f.value / funnelMax) * 100, f.value > 0 ? 8 : 0)}%`,
                        background: `linear-gradient(90deg, ${GREENS[i]}, ${GREENS[i]}99)`
                      }}
                    >
                      {f.value > 0 && f.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="ins-card">
              <p className="ins-card-title">Portafolio por operación</p>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={opData} dataKey="value" cx="50%" cy="50%" outerRadius={70} innerRadius={35} paddingAngle={4}>
                    <Cell fill="#22c55e" />
                    <Cell fill="#60a5fa" />
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* TOP PROPIEDADES */}
          <div className="ins-grid-3">
            {[
              { title: "Más vistas", data: topViews, unit: "vistas" },
              { title: "Más leads", data: topLeads, unit: "leads" },
              { title: "Más WhatsApp", data: topWA, unit: "clicks" },
            ].map(({ title, data, unit }) => {
              const max = data[0]?.[1] || 1
              return (
                <div className="ins-card" key={title}>
                  <p className="ins-card-title">{title}</p>
                  {data.length === 0 ? (
                    <div style={{ color:"rgba(255,255,255,0.2)", fontSize:12, paddingTop:20 }}>Sin datos en el período</div>
                  ) : data.map(([name, val], i) => (
                    <div className="ins-prop-row" key={i}>
                      <span className="ins-prop-name">{name}</span>
                      <div className="ins-prop-bar-wrap">
                        <div className="ins-prop-bar" style={{ width: `${(val / max) * 100}%` }} />
                      </div>
                      <span className="ins-prop-val">{val}</span>
                    </div>
                  ))}
                </div>
              )
            })}
          </div>

          {/* ACTIVIDAD RECIENTE */}
          <div className="ins-card">
            <p className="ins-card-title">Actividad reciente <span>{activity.length} eventos</span></p>
            {activity.length === 0 ? (
              <div style={{ color:"rgba(255,255,255,0.2)", fontSize:12, paddingTop:10 }}>Sin actividad en el período seleccionado</div>
            ) : activity.map((a, i) => (
              <div className="ins-activity-row" key={i}>
                <div className="ins-activity-dot" style={{ background: a.color }} />
                <span className="ins-activity-text">{a.text}</span>
                <span className="ins-activity-time">{timeAgo(a.date)}</span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </>
  )
}