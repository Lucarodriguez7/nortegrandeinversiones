import { useState, useEffect, useRef } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { supabase } from "../../lib/supabaseClient"
import { ArrowLeft, Trash2, Star, Upload, MapPin } from "lucide-react"
import mapboxgl from "mapbox-gl"
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder"
import "mapbox-gl/dist/mapbox-gl.css"
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css"

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Cormorant+Garamond:wght@300;400&display=swap');
  *{box-sizing:border-box;}
  .ep-root{min-height:100vh;background:#050e08;font-family:'Outfit',sans-serif;color:rgba(255,255,255,0.87);padding:40px;}
  .ep-back{display:inline-flex;align-items:center;gap:8px;color:rgba(255,255,255,0.35);font-size:13px;background:none;border:none;cursor:pointer;padding:0;margin-bottom:28px;transition:color 0.2s;font-family:'Outfit',sans-serif;}
  .ep-back:hover{color:#22c55e;}
  .ep-card{max-width:820px;margin:0 auto;background:rgba(255,255,255,0.02);border:1px solid rgba(34,197,94,0.12);border-radius:20px;padding:40px;position:relative;}
  .ep-card::before{content:'';position:absolute;top:0;left:10%;right:10%;height:1px;background:linear-gradient(90deg,transparent,rgba(34,197,94,0.4),transparent);}
  .ep-title{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:300;letter-spacing:0.02em;color:rgba(255,255,255,0.92);margin:0 0 32px;text-align:center;}
  .ep-section{margin-bottom:28px;}
  .ep-section-label{font-size:10px;font-weight:500;letter-spacing:0.12em;text-transform:uppercase;color:rgba(34,197,94,0.7);margin-bottom:14px;padding-bottom:8px;border-bottom:1px solid rgba(34,197,94,0.1);}
  .ep-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
  .ep-grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;}
  .ep-field{display:flex;flex-direction:column;gap:6px;}
  .ep-label{font-size:11px;color:rgba(255,255,255,0.35);letter-spacing:0.06em;}
  .ep-input,.ep-select,.ep-textarea{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:11px 14px;font-family:'Outfit',sans-serif;font-size:13px;color:rgba(255,255,255,0.8);outline:none;transition:border-color 0.2s,background 0.2s;width:100%;}
  .ep-input::placeholder,.ep-textarea::placeholder{color:rgba(255,255,255,0.18);}
  .ep-input:focus,.ep-select:focus,.ep-textarea:focus{border-color:rgba(34,197,94,0.45);background:rgba(34,197,94,0.04);}
  .ep-select option{background:#0d1f14;color:rgba(255,255,255,0.8);}
  .ep-textarea{resize:vertical;min-height:100px;}
  .ep-map-wrap{border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);margin-top:8px;}
  .ep-map{width:100%;height:280px;}
  .ep-geocoder-wrap{margin-bottom:10px;}
  .ep-geocoder-wrap .mapboxgl-ctrl-geocoder{width:100%!important;max-width:100%!important;background:rgba(255,255,255,0.06)!important;border:1px solid rgba(255,255,255,0.1)!important;border-radius:10px!important;box-shadow:none!important;}
  .ep-geocoder-wrap .mapboxgl-ctrl-geocoder input{background:transparent!important;color:rgba(255,255,255,0.8)!important;font-family:'Outfit',sans-serif!important;font-size:13px!important;}
  .ep-geocoder-wrap .mapboxgl-ctrl-geocoder .suggestions{background:#0d1f14!important;border:1px solid rgba(34,197,94,0.2)!important;border-radius:10px!important;}
  .ep-geocoder-wrap .mapboxgl-ctrl-geocoder .suggestions li a{color:rgba(255,255,255,0.7)!important;font-family:'Outfit',sans-serif!important;font-size:12px!important;}
  .ep-geocoder-wrap .mapboxgl-ctrl-geocoder .suggestions li a:hover{background:rgba(34,197,94,0.1)!important;}
  .ep-coords{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;}
  .ep-coord-box{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:8px;padding:8px 12px;font-size:11px;color:rgba(255,255,255,0.3);}
  .ep-coord-val{font-size:13px;color:rgba(34,197,94,0.8);font-weight:500;margin-top:2px;}
  .ep-dropzone{border:2px dashed rgba(34,197,94,0.2);border-radius:12px;padding:28px;text-align:center;cursor:pointer;transition:all 0.2s;background:rgba(34,197,94,0.02);}
  .ep-dropzone:hover{border-color:rgba(34,197,94,0.4);background:rgba(34,197,94,0.05);}
  .ep-dropzone-icon{width:36px;height:36px;border-radius:10px;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.2);display:flex;align-items:center;justify-content:center;margin:0 auto 10px;color:#22c55e;}
  .ep-dropzone-text{font-size:13px;color:rgba(255,255,255,0.4);}
  .ep-uploading{font-size:12px;color:#22c55e;margin-top:6px;}
  .ep-img-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:14px;}
  .ep-img-wrap{position:relative;border-radius:10px;overflow:hidden;cursor:move;border:1px solid rgba(255,255,255,0.08);}
  .ep-img-wrap img{width:100%;height:80px;object-fit:cover;display:block;}
  .ep-img-main{position:absolute;top:6px;left:6px;background:#22c55e;color:#050e08;font-size:9px;font-weight:700;padding:2px 6px;border-radius:4px;}
  .ep-img-overlay{position:absolute;inset:0;background:rgba(0,0,0,0.55);opacity:0;transition:opacity 0.15s;display:flex;align-items:center;justify-content:center;gap:8px;}
  .ep-img-wrap:hover .ep-img-overlay{opacity:1;}
  .ep-img-btn{background:rgba(255,255,255,0.9);border:none;border-radius:6px;padding:5px;cursor:pointer;display:flex;align-items:center;color:#050e08;}
  .ep-featured-wrap{display:flex;align-items:center;gap:10px;padding:14px;border-radius:10px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.03);cursor:pointer;}
  .ep-featured-check{width:18px;height:18px;border-radius:5px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);display:flex;align-items:center;justify-content:center;transition:all 0.2s;flex-shrink:0;}
  .ep-featured-check.on{background:#22c55e;border-color:#22c55e;}
  .ep-featured-label{font-size:13px;color:rgba(255,255,255,0.6);}
  .ep-featured-sub{font-size:11px;color:rgba(255,255,255,0.25);margin-top:2px;}
  .ep-submit{width:100%;padding:14px;background:linear-gradient(135deg,#16a34a,#22c55e);border:none;border-radius:12px;font-family:'Outfit',sans-serif;font-size:14px;font-weight:500;color:#fff;cursor:pointer;transition:all 0.2s;box-shadow:0 4px 20px rgba(34,197,94,0.25);margin-top:8px;}
  .ep-submit:hover{transform:translateY(-1px);box-shadow:0 8px 28px rgba(34,197,94,0.35);}
  .ep-submit:disabled{opacity:0.5;cursor:not-allowed;transform:none;}
  .ep-loading{display:flex;align-items:center;justify-content:center;min-height:100vh;background:#050e08;color:rgba(255,255,255,0.3);font-family:'Outfit',sans-serif;font-size:14px;}
`

export default function EditProperty() {
  const navigate = useNavigate()
  const { id } = useParams()

  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [city, setCity] = useState("")
  const [type, setType] = useState("")
  const [operation, setOperation] = useState("Venta")
  const [zone, setZone] = useState("")
  const [description, setDescription] = useState("")
  const [bedrooms, setBedrooms] = useState("")
  const [bathrooms, setBathrooms] = useState("")
  const [area, setArea] = useState("")
  const [featured, setFeatured] = useState(false)
  const [address, setAddress] = useState("")
  const [latitude, setLatitude] = useState(null)
  const [longitude, setLongitude] = useState(null)
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [dragIndex, setDragIndex] = useState(null)

  const fileInputRef = useRef(null)
  const mapContainer = useRef(null)
  const geocoderContainer = useRef(null)
  const markerRef = useRef(null)
  const mapRef = useRef(null)
  const mapReady = useRef(false)

  const getImageUrl = (path) => {
    if (!path) return "https://images.unsplash.com/photo-1560518883-ce09059eeffa"
    if (path.startsWith("http")) return path
    const { data } = supabase.storage.from("properties").getPublicUrl(path)
    return data.publicUrl
  }

  // Cargar propiedad
  useEffect(() => {
    const fetch = async () => {
      const { data, error } = await supabase.from("properties").select("*").eq("id", id).single()
      if (error) { alert("Error cargando propiedad"); return }
      setTitle(data.title || "")
      setPrice(data.price?.toString() || "")
      setCity(data.city || "")
      setType(data.type || "")
      setOperation(data.operation || "Venta")
      setZone(data.zone || "")
      setDescription(data.description || "")
      setBedrooms(data.bedrooms?.toString() || "")
      setBathrooms(data.bathrooms?.toString() || "")
      setArea(data.area?.toString() || "")
      setFeatured(data.featured || false)
      setAddress(data.address || "")
      setLatitude(data.latitude)
      setLongitude(data.longitude)
      if (data.images) {
        try { setImages(JSON.parse(data.images)) }
        catch { setImages(data.images.split(",")) }
      }
      setLoadingData(false)
    }
    fetch()
  }, [id])

  // Iniciar mapa cuando tengamos coordenadas
  useEffect(() => {
    if (loadingData) return
    if (mapReady.current) return
    if (!mapContainer.current) return
    mapReady.current = true

    const center = latitude && longitude ? [longitude, latitude] : [-57.5426, -38.0055]
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center,
      zoom: latitude ? 14 : 12
    })
    mapRef.current = map

    // Geocoder
    const geocoder = new MapboxGeocoder({
      accessToken: mapboxgl.accessToken,
      mapboxgl,
      marker: false,
      placeholder: "Buscar dirección...",
      language: "es"
    })
    if (geocoderContainer.current) geocoderContainer.current.appendChild(geocoder.onAdd(map))

    geocoder.on("result", (e) => {
      const [lng, lat] = e.result.geometry.coordinates
      setAddress(e.result.place_name)
      setLongitude(lng)
      setLatitude(lat)
      placeMarker(map, lng, lat)
      map.flyTo({ center: [lng, lat], zoom: 16 })
    })

    // Marker inicial si hay coords
    if (latitude && longitude) placeMarker(map, longitude, latitude)

    // Click en mapa
    map.on("click", async (e) => {
      const { lng, lat } = e.lngLat
      setLatitude(lat)
      setLongitude(lng)
      placeMarker(map, lng, lat)
      try {
        const res = await window.fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}`)
        const data = await res.json()
        if (data.features?.length > 0) setAddress(data.features[0].place_name)
      } catch {}
    })

    return () => map.remove()
  }, [loadingData])

  const placeMarker = (map, lng, lat) => {
    if (!markerRef.current) {
      markerRef.current = new mapboxgl.Marker({ draggable: true, color: "#22c55e" })
        .setLngLat([lng, lat]).addTo(map)
      markerRef.current.on("dragend", () => {
        const pos = markerRef.current.getLngLat()
        setLatitude(pos.lat)
        setLongitude(pos.lng)
      })
    } else {
      markerRef.current.setLngLat([lng, lat])
    }
  }

  // Imágenes
  const uploadImages = async (files) => {
    setUploading(true)
    const uploaded = []
    for (const file of Array.from(files)) {
      const fileName = `${Date.now()}-${file.name}`
      const { error } = await supabase.storage.from("properties").upload(fileName, file)
      if (!error) uploaded.push(fileName)
    }
    setImages(prev => [...prev, ...uploaded])
    setUploading(false)
  }

  const removeImage = (i) => setImages(prev => prev.filter((_, idx) => idx !== i))
  const setMainImage = (i) => {
    const imgs = [...images]
    const [sel] = imgs.splice(i, 1)
    setImages([sel, ...imgs])
  }
  const handleDragStart = (i) => setDragIndex(i)
  const handleDropImage = (i) => {
    if (dragIndex === null) return
    const imgs = [...images]
    const [dragged] = imgs.splice(dragIndex, 1)
    imgs.splice(i, 0, dragged)
    setImages(imgs)
    setDragIndex(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const { error } = await supabase.from("properties").update({
      title, price: Number(price), city, type, operation, zone,
      description, bedrooms: Number(bedrooms), bathrooms: Number(bathrooms),
      area: Number(area), featured, address,
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null,
      images: JSON.stringify(images)
    }).eq("id", id)
    setSaving(false)
    if (error) { alert("Error actualizando propiedad"); return }
    navigate("/admin/dashboard")
  }

  if (loadingData) return <div className="ep-loading">Cargando propiedad...</div>

  return (
    <>
      <style>{css}</style>
      <div className="ep-root">
        <button className="ep-back" onClick={() => navigate("/admin/dashboard")}>
          <ArrowLeft size={15} /> Volver al Dashboard
        </button>

        <div className="ep-card">
          <h1 className="ep-title">Editar Propiedad</h1>

          <form onSubmit={handleSubmit}>

            {/* INFO GENERAL */}
            <div className="ep-section">
              <div className="ep-section-label">Información general</div>
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                <div className="ep-field">
                  <label className="ep-label">Título</label>
                  <input className="ep-input" placeholder="Título de la propiedad" value={title} onChange={e => setTitle(e.target.value)} required />
                </div>
                <div className="ep-grid-2">
                  <div className="ep-field">
                    <label className="ep-label">Precio</label>
                    <input className="ep-input" placeholder="Ej: 150000" value={price} onChange={e => setPrice(e.target.value)} required />
                  </div>
                  <div className="ep-field">
                    <label className="ep-label">Ciudad</label>
                    <input className="ep-input" placeholder="Ej: Mar del Plata" value={city} onChange={e => setCity(e.target.value)} required />
                  </div>
                </div>
                <div className="ep-grid-2">
                  <div className="ep-field">
                    <label className="ep-label">Operación</label>
                    <select className="ep-select" value={operation} onChange={e => setOperation(e.target.value)}>
                      <option>Venta</option>
                      <option>Alquiler</option>
                    </select>
                  </div>
                  <div className="ep-field">
                    <label className="ep-label">Tipo de inmueble</label>
                    <select className="ep-select" value={type} onChange={e => setType(e.target.value)}>
                      <option value="">Seleccionar...</option>
                      <option>Casa</option>
                      <option>Departamento</option>
                      <option>Dúplex</option>
                      <option>Oficina</option>
                      <option>Terreno</option>
                      <option>Lote</option>
                      <option>Local Comercial</option>
                    </select>
                  </div>
                </div>
                <div className="ep-field">
                  <label className="ep-label">Zona</label>
                  <select className="ep-select" value={zone} onChange={e => setZone(e.target.value)}>
                    <option value="">Seleccionar zona...</option>
                    <option>Centro</option>
                    <option>Microcentro</option>
                    <option>Barrio Libertad</option>
                    <option>Barrio Jardín</option>
                    <option>Barrio Alberdi</option>
                    <option>Barrio Belgrano</option>
                    <option>Barrio Ramón Carrillo</option>
                    <option>Barrio Palermo</option>
                    <option>La Banda</option>
                    <option>Termas de Río Hondo</option>
                    <option>Zona Norte</option>
                    <option>Zona Sur</option>
                    <option>Barrio Privado</option>
                  </select>
                </div>
                <div className="ep-field">
                  <label className="ep-label">Descripción</label>
                  <textarea className="ep-textarea" placeholder="Descripción de la propiedad..." value={description} onChange={e => setDescription(e.target.value)} />
                </div>
              </div>
            </div>

            {/* CARACTERÍSTICAS */}
            <div className="ep-section">
              <div className="ep-section-label">Características</div>
              <div className="ep-grid-3">
                <div className="ep-field">
                  <label className="ep-label">Dormitorios</label>
                  <input className="ep-input" placeholder="Ej: 3" value={bedrooms} onChange={e => setBedrooms(e.target.value)} />
                </div>
                <div className="ep-field">
                  <label className="ep-label">Baños</label>
                  <input className="ep-input" placeholder="Ej: 2" value={bathrooms} onChange={e => setBathrooms(e.target.value)} />
                </div>
                <div className="ep-field">
                  <label className="ep-label">Superficie (m²)</label>
                  <input className="ep-input" placeholder="Ej: 120" value={area} onChange={e => setArea(e.target.value)} />
                </div>
              </div>
            </div>

            {/* UBICACIÓN */}
            <div className="ep-section">
              <div className="ep-section-label">Ubicación</div>
              <div className="ep-geocoder-wrap" ref={geocoderContainer} />
              <div className="ep-map-wrap">
                <div ref={mapContainer} className="ep-map" />
              </div>
              <div className="ep-coords">
                <div className="ep-coord-box">
                  Latitud
                  <div className="ep-coord-val">{latitude ? Number(latitude).toFixed(6) : "—"}</div>
                </div>
                <div className="ep-coord-box">
                  Longitud
                  <div className="ep-coord-val">{longitude ? Number(longitude).toFixed(6) : "—"}</div>
                </div>
              </div>
              {address && (
                <div style={{ marginTop:10, display:"flex", alignItems:"center", gap:6, fontSize:12, color:"rgba(255,255,255,0.35)" }}>
                  <MapPin size={12} color="#22c55e" /> {address}
                </div>
              )}
            </div>

            {/* IMÁGENES */}
            <div className="ep-section">
              <div className="ep-section-label">Imágenes</div>
              <div
                className="ep-dropzone"
                onClick={() => fileInputRef.current?.click()}
                onDrop={e => { e.preventDefault(); uploadImages(e.dataTransfer.files) }}
                onDragOver={e => e.preventDefault()}
              >
                <div className="ep-dropzone-icon"><Upload size={16} /></div>
                <div className="ep-dropzone-text">Arrastrá imágenes o hacé click para agregar más</div>
                {uploading && <div className="ep-uploading">Subiendo...</div>}
              </div>
              <input type="file" multiple accept="image/*" ref={fileInputRef} hidden onChange={e => uploadImages(e.target.files)} />

              {images.length > 0 && (
                <div className="ep-img-grid">
                  {images.map((img, i) => (
                    <div
                      key={i} className="ep-img-wrap"
                      draggable
                      onDragStart={() => handleDragStart(i)}
                      onDragOver={e => e.preventDefault()}
                      onDrop={() => handleDropImage(i)}
                    >
                      <img src={getImageUrl(img)} alt="" />
                      {i === 0 && <div className="ep-img-main">Principal</div>}
                      <div className="ep-img-overlay">
                        <button type="button" className="ep-img-btn" onClick={() => setMainImage(i)}><Star size={13} /></button>
                        <button type="button" className="ep-img-btn" onClick={() => removeImage(i)}><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* DESTACADA */}
            <div className="ep-section">
              <div className="ep-section-label">Visibilidad</div>
              <div className="ep-featured-wrap" onClick={() => setFeatured(f => !f)}>
                <div className={`ep-featured-check${featured ? " on" : ""}`}>
                  {featured && <Star size={11} fill="white" color="white" />}
                </div>
                <div>
                  <div className="ep-featured-label">Propiedad destacada</div>
                  <div className="ep-featured-sub">Aparece primero en la página principal</div>
                </div>
              </div>
            </div>

            <button className="ep-submit" type="submit" disabled={saving}>
              {saving ? "Guardando cambios..." : "Guardar cambios"}
            </button>
          </form>
        </div>
      </div>
    </>
  )
}