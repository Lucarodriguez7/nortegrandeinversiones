// ─────────────────────────────────────────────────────────────────
//  supabaseNormalizer.js
//  Traduce una fila de la tabla "properties" de Supabase
//  al formato que esperan PropertyCard y PropertyDetail.
// ─────────────────────────────────────────────────────────────────
import { supabase } from "../lib/supabaseClient";
import config from "../config";

// Agente por defecto si no hay uno en la DB
const DEFAULT_AGENT = {
  name:  config.brand?.agentName  || config.brand?.name  || "Asesor Inmobiliario",
  phone: config.brand?.whatsapp   || config.contact?.whatsapp || "",
  photo: config.brand?.agentPhoto || "",
};

// Obtiene la URL pública de una imagen guardada en Supabase Storage
function getPublicUrl(path) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const { data } = supabase.storage.from("properties").getPublicUrl(path);
  return data?.publicUrl || null;
}

// Parsea el campo "images" que viene como JSON string o array
function parseImages(images) {
  if (!images) return [];
  try {
    const parsed = typeof images === "string" ? JSON.parse(images) : images;
    return Array.isArray(parsed)
      ? parsed.map(getPublicUrl).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

// Genera un slug a partir del título e id
function makeSlug(title, id) {
  const base = (title || "propiedad")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base}-${id}`;
}

// ── Normalizador principal ────────────────────────────────────────
export function normalizeSupabaseProperty(row) {
  if (!row) return null;

  const photos = parseImages(row.images);

  return {
    // Identidad
    id:              row.id,
    slug:            row.slug || makeSlug(row.title, row.id),

    // Textos
    title:           row.title           || "Sin título",
    subtitle:        row.subtitle        || [row.type, row.city].filter(Boolean).join(" · "),
    description:     row.description     || "",
    address:         row.address         || "",
    neighborhood:    row.zone            || row.neighborhood || "",
    city:            row.city            || "",

    // Precio
    price:           Number(row.price)   || 0,
    currency:        row.currency        || "USD",
    expenses:        row.expenses        || null,
    expensesCurrency: "ARS",

    // Clasificación
    operation:       (row.operation || "").toLowerCase(),
    type:            (row.type      || "").toLowerCase(),
    status:          row.status          || "disponible",

    // Destacada / nueva
    featured:        row.featured        || false,
    isNew:           row.is_new          || false,

    // Características
    rooms:           row.rooms           || row.bedrooms || null,
    bedrooms:        row.bedrooms        || null,
    bathrooms:       row.bathrooms       || null,
    garage:          row.garage          || null,
    surfaceCovered:  row.area            || row.surface_covered || null,
    surfaceTotal:    row.surface_total   || row.area || null,
    surfaceTerrace:  row.surface_terrace || null,
    floor:           row.floor           || null,
    totalFloors:     row.total_floors    || null,
    orientation:     row.orientation     || null,
    antiquity:       row.antiquity       || null,

    // Extras
    highlights:      row.highlights      || [],
    amenities:       row.amenities       || [],

    // Imágenes
    photos:          photos.length > 0
                       ? photos
                       : ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=85"],

    // Ubicación
    lat:             row.latitude        || null,
    lng:             row.longitude       || null,

    // Agente
    agent:           row.agent           || DEFAULT_AGENT,

    // Media
    videoUrl:        row.video_url       || null,
    virtualTourUrl:  row.virtual_tour_url || null,

    // Orden
    display_order:   row.display_order   || 0,
    created_at:      row.created_at      || null,
  };
}

export function normalizeSupabaseList(rows) {
  return (rows || []).map(normalizeSupabaseProperty);
}