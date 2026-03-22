import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabaseClient"
import { useNavigate, Link, NavLink } from "react-router-dom"
import {
  Star, Search, LayoutDashboard, Building2, Mail,
  BarChart3, Plus, LogOut, Edit, GripVertical, Eye
} from "lucide-react"

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Cormorant+Garamond:wght@300;400&display=swap');
  *{box-sizing:border-box;}
  .pm-root{display:flex;min-height:100vh;background:#050e08;font-family:'Outfit',sans-serif;color:rgba(255,255,255,0.87);}

  /* SIDEBAR */
  .db-sidebar{width:220px;min-width:220px;background:rgba(255,255,255,0.03);border-right:1px solid rgba(34,197,94,0.12);display:flex;flex-direction:column;justify-content:space-between;}
  .db-logo{padding:28px 24px 24px;border-bottom:1px solid rgba(34,197,94,0.1);font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:400;letter-spacing:0.04em;color:rgba(255,255,255,0.9);display:flex;align-items:center;gap:10px;}
  .db-logo-dot{width:8px;height:8px;background:#22c55e;border-radius:50%;box-shadow:0 0 8px rgba(34,197,94,0.8);}
  .db-nav{padding:16px 12px;display:flex;flex-direction:column;gap:4px;}
  .db-nav-link{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:400;color:rgba(255,255,255,0.45);text-decoration:none;transition:all 0.2s;cursor:pointer;border:none;background:none;width:100%;text-align:left;font-family:'Outfit',sans-serif;}
  .db-nav-link:hover{color:rgba(255,255,255,0.85);background:rgba(255,255,255,0.05);}
  .db-nav-link.active{color:#22c55e;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.2);}
  .db-nav-badge{margin-left:auto;background:#22c55e;color:#050e08;font-size:10px;font-weight:600;padding:2px 7px;border-radius:99px;}
  .db-logout{padding:16px 12px;border-top:1px solid rgba(34,197,94,0.1);}

  /* CONTENT */
  .pm-content{flex:1;padding:36px 40px;overflow-y:auto;}
  .pm-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px;}
  .pm-title{font-family:'Cormorant Garamond',serif;font-size:32px;font-weight:300;letter-spacing:0.02em;color:rgba(255,255,255,0.92);margin:0 0 4px;}
  .pm-subtitle{font-size:12px;color:rgba(255,255,255,0.3);letter-spacing:0.06em;}

  /* BADGE DESTACADAS */
  .pm-featured-badge{display:flex;align-items:center;gap:8px;background:rgba(250,204,21,0.08);border:1px solid rgba(250,204,21,0.2);border-radius:10px;padding:8px 16px;}
  .pm-featured-badge span{font-size:13px;color:#facc15;font-weight:500;}
  .pm-featured-badge small{font-size:11px;color:rgba(250,204,21,0.5);}

  /* SEARCH */
  .pm-search-wrap{position:relative;width:360px;margin-bottom:20px;}
  .pm-search-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:rgba(255,255,255,0.25);pointer-events:none;display:flex;}
  .pm-search{width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:10px 12px 10px 36px;font-family:'Outfit',sans-serif;font-size:13px;color:rgba(255,255,255,0.8);outline:none;transition:border-color 0.2s;box-sizing:border-box;}
  .pm-search::placeholder{color:rgba(255,255,255,0.2);}
  .pm-search:focus{border-color:rgba(34,197,94,0.4);background:rgba(34,197,94,0.04);}

  /* PROPERTY CARD */
  .pm-list{display:flex;flex-direction:column;gap:10px;}
  .pm-card{display:flex;align-items:center;gap:16px;background:rgba(255,255,255,0.02);border:1px solid rgba(34,197,94,0.08);border-radius:14px;padding:16px 20px;transition:all 0.2s;cursor:grab;}
  .pm-card:hover{border-color:rgba(34,197,94,0.2);background:rgba(34,197,94,0.03);}
  .pm-card.dragging{opacity:0.5;border-color:rgba(34,197,94,0.4);}
  .pm-card.featured-card{border-color:rgba(250,204,21,0.2);background:rgba(250,204,21,0.03);}

  /* DRAG HANDLE */
  .pm-drag{color:rgba(255,255,255,0.15);flex-shrink:0;cursor:grab;}
  .pm-drag:active{cursor:grabbing;}

  /* IMAGES */
  .pm-imgs{display:flex;gap:6px;flex-shrink:0;}
  .pm-img{width:64px;height:48px;object-fit:cover;border-radius:8px;border:1px solid rgba(255,255,255,0.07);}

  /* INFO */
  .pm-info{flex:1;min-width:0;}
  .pm-prop-title{font-weight:500;font-size:14px;color:rgba(255,255,255,0.85);margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .pm-tags{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
  .pm-tag{display:inline-block;padding:3px 8px;border-radius:5px;font-size:11px;}
  .pm-tag-op{background:rgba(96,165,250,0.1);color:#60a5fa;}
  .pm-tag-type{background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.4);}
  .pm-tag-city{background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.4);}
  .pm-price{font-size:15px;font-weight:600;color:#22c55e;margin-top:6px;}

  /* ACTIONS */
  .pm-actions{display:flex;align-items:center;gap:8px;flex-shrink:0;}
  .pm-action-btn{padding:7px 14px;border-radius:8px;border:none;font-family:'Outfit',sans-serif;font-size:12px;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all 0.15s;text-decoration:none;}
  .pm-star-btn{background:rgba(255,255,255,0.05);color:rgba(255,255,255,0.35);}
  .pm-star-btn:hover{background:rgba(250,204,21,0.12);color:#facc15;}
  .pm-star-btn.on{background:rgba(250,204,21,0.15);color:#facc15;border:1px solid rgba(250,204,21,0.25);}
  .pm-edit-btn{background:rgba(34,197,94,0.1);color:#22c55e;border:1px solid rgba(34,197,94,0.2);}
  .pm-edit-btn:hover{background:rgba(34,197,94,0.2);}

  /* EMPTY */
  .pm-empty{padding:60px;text-align:center;color:rgba(255,255,255,0.2);font-size:13px;background:rgba(255,255,255,0.02);border:1px solid rgba(34,197,94,0.08);border-radius:14px;}

  /* ORDER HINT */
  .pm-hint{font-size:11px;color:rgba(255,255,255,0.2);margin-bottom:14px;display:flex;align-items:center;gap:6px;}
`

export default function PropertiesManager() {
  const [properties, setProperties] = useState([])
  const [search, setSearch] = useState("")
  const [dragIndex, setDragIndex] = useState(null)
  const [totalLeads, setTotalLeads] = useState(0)
  const navigate = useNavigate()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = "/admin/login"
  }

  useEffect(() => {
    loadProperties()
    supabase.from("leads").select("*", { count: "exact", head: true }).then(({ count }) => setTotalLeads(count || 0))
  }, [])

  const loadProperties = async () => {
    const { data } = await supabase.from("properties").select("*").order("display_order", { ascending: true })
    if (data) setProperties(data)
  }

  const formatPrice = (price) => {
    if (!price) return ""
    return new Intl.NumberFormat("es-AR").format(price)
  }

  const getImages = (images) => {
    if (!images) return []
    try { return JSON.parse(images) } catch { return images.split(",") }
  }

  const getImageUrl = (path) => {
    if (!path) return "https://images.unsplash.com/photo-1560518883-ce09059eeffa"
    if (path.startsWith("http")) return path
    const { data } = supabase.storage.from("properties").getPublicUrl(path)
    return data.publicUrl
  }

  const handleDragStart = (i) => setDragIndex(i)

  const handleDrop = async (i) => {
    if (dragIndex === null) return
    const list = [...filteredProperties]
    const [dragged] = list.splice(dragIndex, 1)
    list.splice(i, 0, dragged)
    setProperties(list)
    setDragIndex(null)
    for (let idx = 0; idx < list.length; idx++) {
      await supabase.from("properties").update({ display_order: idx }).eq("id", list[idx].id)
    }
  }

  const toggleFeatured = async (property) => {
    const featuredCount = properties.filter(p => p.featured).length
    if (!property.featured && featuredCount >= 5) {
      alert("Solo podés tener 5 propiedades destacadas")
      return
    }
    await supabase.from("properties").update({ featured: !property.featured }).eq("id", property.id)
    loadProperties()
  }

  const featuredCount = properties.filter(p => p.featured).length

  const filteredProperties = properties.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <style>{css}</style>
      <div className="pm-root">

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
              <NavLink to="/admin/properties" className={({ isActive }) => `db-nav-link${isActive ? " active" : ""}`}>
                <Building2 size={16} /> Propiedades
              </NavLink>
              <Link to="/admin/leads" className="db-nav-link">
                <Mail size={16} /> Leads
                {totalLeads > 0 && <span className="db-nav-badge">{totalLeads}</span>}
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
        <div className="pm-content">

          {/* HEADER */}
          <div className="pm-header">
            <div>
              <h1 className="pm-title">Propiedades</h1>
              <p className="pm-subtitle">{filteredProperties.length} propiedades en total</p>
            </div>
            <div className="pm-featured-badge">
              <Star size={14} color="#facc15" fill="#facc15" />
              <span>{featuredCount}/5</span>
              <small>destacadas</small>
            </div>
          </div>

          {/* SEARCH */}
          <div className="pm-search-wrap">
            <span className="pm-search-icon"><Search size={14} /></span>
            <input
              className="pm-search"
              placeholder="Buscar propiedad..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* HINT */}
          <div className="pm-hint">
            <GripVertical size={12} /> Arrastrá las tarjetas para cambiar el orden de aparición
          </div>

          {/* LIST */}
          <div className="pm-list">
            {filteredProperties.length === 0 && (
              <div className="pm-empty">No se encontraron propiedades</div>
            )}

            {filteredProperties.map((p, index) => {
              const imgs = getImages(p.images)
              return (
                <div
                  key={p.id}
                  className={`pm-card${p.featured ? " featured-card" : ""}${dragIndex === index ? " dragging" : ""}`}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={e => e.preventDefault()}
                  onDrop={() => handleDrop(index)}
                >
                  {/* DRAG */}
                  <div className="pm-drag"><GripVertical size={16} /></div>

                  {/* IMAGES */}
                  <div className="pm-imgs">
                    {imgs.slice(0, 3).map((img, i) => (
                      <img key={i} src={getImageUrl(img)} className="pm-img" alt="" />
                    ))}
                    {imgs.length === 0 && (
                      <img src="https://images.unsplash.com/photo-1560518883-ce09059eeffa" className="pm-img" alt="" />
                    )}
                  </div>

                  {/* INFO */}
                  <div className="pm-info">
                    <div className="pm-prop-title">{p.title}</div>
                    <div className="pm-tags">
                      {p.operation && <span className="pm-tag pm-tag-op">{p.operation}</span>}
                      {p.type && <span className="pm-tag pm-tag-type">{p.type}</span>}
                      {p.city && <span className="pm-tag pm-tag-city">{p.city}</span>}
                    </div>
                    <div className="pm-price">$ {formatPrice(p.price)}</div>
                  </div>

                  {/* ACTIONS */}
                  <div className="pm-actions">
                    <button
                      className={`pm-action-btn pm-star-btn${p.featured ? " on" : ""}`}
                      onClick={() => toggleFeatured(p)}
                    >
                      <Star size={14} fill={p.featured ? "currentColor" : "none"} />
                      {p.featured ? "Destacada" : "Destacar"}
                    </button>
                    <Link to={`/admin/edit/${p.id}`} className="pm-action-btn pm-edit-btn">
                      <Edit size={14} /> Editar
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}