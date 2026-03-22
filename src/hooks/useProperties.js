// ─────────────────────────────────────────────────────────────────
//  useProperties.js
//  Prioridad de fuente de datos:
//    1. Supabase  (si supabase.enabled = true en config.js)
//    2. Tokko     (si tokko.enabled = true en config.js)
//    3. Mock      (fallback siempre disponible)
// ─────────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback, useRef } from "react";
import config from "../config";
import { supabase } from "../lib/supabaseClient";
import { normalizeSupabaseList, normalizeSupabaseProperty } from "../utils/supabaseNormalizer";
import { normalizeList, normalizeProperty } from "../utils/tokkoNormalizer";
import {
  mockProperties,
  getPropertyBySlug as mockGetBySlug,
  filterProperties  as mockFilter,
  getFeatured       as mockGetFeatured,
} from "../utils/mockData";

const { tokko } = config;

// Supabase habilitado si las env vars están presentes
const supabaseEnabled =
  !!import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_URL !== "https://tu-proyecto.supabase.co";

// ── Caché en memoria ──────────────────────────────────────────────
const cache = new Map();
function cacheKey(path, params) {
  return path + JSON.stringify(params || {});
}

// ── Fetch Tokko con caché ─────────────────────────────────────────
async function tokkoFetch(endpoint, params = {}) {
  const key = cacheKey(endpoint, params);
  if (cache.has(key)) return cache.get(key);
  const url = new URL(`${tokko.apiBaseUrl}${endpoint}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  });
  const res  = await fetch(url.toString());
  if (!res.ok) throw new Error(`Tokko API error ${res.status}`);
  const data = await res.json();
  cache.set(key, data);
  setTimeout(() => cache.delete(key), 5 * 60 * 1000);
  return data;
}

// ═══════════════════════════════════════════════════════════════════
//  useProperties — listado con filtros
// ═══════════════════════════════════════════════════════════════════
export function useProperties(filters = {}) {
  const [properties, setProperties] = useState([]);
  const [total,      setTotal]      = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const abortRef = useRef(null);

  const { operation, type, neighborhood, search, sort, limit = 24, offset = 0 } = filters;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    try {

      // ── MODO SUPABASE ─────────────────────────────────────────
      if (supabaseEnabled) {
        let query = supabase
          .from("properties")
          .select("*", { count: "exact" })
          .eq("status", "active")

        if (operation)    query = query.ilike("operation", operation)
        if (type)         query = query.ilike("type", type)
        if (neighborhood) query = query.ilike("zone", `%${neighborhood}%`)
        if (search?.trim()) {
          query = query.or(
            `title.ilike.%${search}%,city.ilike.%${search}%,zone.ilike.%${search}%,address.ilike.%${search}%`
          )
        }

        if (sort === "price-asc")  query = query.order("price", { ascending: true })
        else if (sort === "price-desc") query = query.order("price", { ascending: false })
        else if (sort === "new")   query = query.order("created_at", { ascending: false })
        else                       query = query.order("display_order", { ascending: true })

        query = query.range(offset, offset + limit - 1)

        const { data, count, error: sbError } = await query

        if (sbError) throw sbError

        setTotal(count || 0)
        setProperties(normalizeSupabaseList(data || []))
        return
      }

      // ── MODO TOKKO ────────────────────────────────────────────
      if (tokko.enabled) {
        const params = {
          limit, offset,
          ...(operation && { operation_type: tokkoOperationType(operation) }),
          ...(type      && { property_type:  tokkoPropertyType(type)       }),
          ...(search    && { search                                         }),
          ...(sort === "price-asc"  && { order_by: "price_from_usd"  }),
          ...(sort === "price-desc" && { order_by: "-price_from_usd" }),
          ...(sort === "new"        && { order_by: "-created_at"     }),
        };
        const data = await tokkoFetch("/properties", params);
        setTotal(data.meta?.total_count || 0);
        setProperties(normalizeList(data.objects || []));
        return
      }

      // ── MODO MOCK ─────────────────────────────────────────────
      await new Promise((r) => setTimeout(r, 350));
      let results = mockFilter({ operation, type, neighborhood });
      if (search?.trim()) {
        const q = search.toLowerCase();
        results = results.filter((p) =>
          p.title.toLowerCase().includes(q)        ||
          p.address.toLowerCase().includes(q)      ||
          p.neighborhood?.toLowerCase().includes(q)
        );
      }
      if (sort === "price-asc")  results.sort((a, b) => a.price - b.price);
      if (sort === "price-desc") results.sort((a, b) => b.price - a.price);
      if (sort === "new")        results.sort((a, b) => b.id - a.id);
      if (sort === "default")    results.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
      setTotal(results.length);
      setProperties(results.slice(offset, offset + limit));

    } catch (err) {
      if (err.name === "AbortError") return;
      console.error("[useProperties]", err);
      setError(err.message);
      setProperties(mockFilter({ operation, type }).slice(0, limit));
    } finally {
      setLoading(false);
    }
  }, [operation, type, neighborhood, search, sort, limit, offset]);

  useEffect(() => { load(); }, [load]);

  return { properties, total, loading, error, refetch: load };
}

// ═══════════════════════════════════════════════════════════════════
//  useFeaturedProperties — destacadas para el Home
// ═══════════════════════════════════════════════════════════════════
export function useFeaturedProperties(limit = 3) {
  const [properties, setProperties] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [source,     setSource]     = useState("featured");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {

        // ── SUPABASE ────────────────────────────────────────────
        if (supabaseEnabled) {
          const { data: featured } = await supabase
            .from("properties")
            .select("*")
            .eq("featured", true)
            .eq("status", "active")
            .order("display_order", { ascending: true })
            .limit(limit)

          if (featured?.length > 0) {
            setProperties(normalizeSupabaseList(featured))
            setSource("featured")
          } else {
            // Sin destacadas → más recientes
            const { data: recent } = await supabase
              .from("properties")
              .select("*")
              .eq("status", "active")
              .order("created_at", { ascending: false })
              .limit(limit)
            setProperties(normalizeSupabaseList(recent || []))
            setSource("recent")
          }
          return
        }

        // ── TOKKO ───────────────────────────────────────────────
        if (tokko.enabled) {
          const featuredData = await tokkoFetch("/properties", {
            limit, is_starred_on_web: true, order_by: "-created_at",
          });
          const featuredList = normalizeList(featuredData.objects || []);
          if (featuredList.length > 0) {
            setProperties(featuredList.slice(0, limit)); setSource("featured");
          } else {
            const recentData = await tokkoFetch("/properties", { limit, order_by: "-created_at" });
            setProperties(normalizeList(recentData.objects || []).slice(0, limit)); setSource("recent");
          }
          return
        }

        // ── MOCK ────────────────────────────────────────────────
        await new Promise((r) => setTimeout(r, 300));
        const featured = mockGetFeatured();
        if (featured.length > 0) {
          setProperties(featured.slice(0, limit)); setSource("featured");
        } else {
          setProperties(mockProperties.slice(0, limit)); setSource("recent");
        }

      } catch (err) {
        console.error("[useFeaturedProperties]", err);
        setError(err.message);
        setProperties(mockGetFeatured().slice(0, limit));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [limit]);

  return { properties, loading, error, source };
}

// ═══════════════════════════════════════════════════════════════════
//  useProperty — una sola propiedad por slug o id
// ═══════════════════════════════════════════════════════════════════
export function useProperty(slugOrId) {
  const [property, setProperty] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    if (!slugOrId) return;

    async function load() {
      setLoading(true);
      setError(null);
      try {

        // ── SUPABASE ────────────────────────────────────────────
        if (supabaseEnabled) {
          // Intentar por id numérico extraído del slug o directamente
          const id = extractIdFromSlug(slugOrId)
          if (id) {
            const { data, error: sbError } = await supabase
              .from("properties")
              .select("*")
              .eq("id", id)
              .single()
            if (!sbError && data) {
              setProperty(normalizeSupabaseProperty(data))
              return
            }
          }
          // Si no tiene id, buscar por slug si la tabla lo tiene
          const { data } = await supabase
            .from("properties")
            .select("*")
            .eq("slug", slugOrId)
            .single()
          setProperty(data ? normalizeSupabaseProperty(data) : null)
          return
        }

        // ── TOKKO ───────────────────────────────────────────────
        if (tokko.enabled) {
          const id = extractIdFromSlug(slugOrId);
          if (!id) throw new Error("ID inválido");
          const data = await tokkoFetch(`/properties/${id}`);
          setProperty(normalizeProperty(data));
          return
        }

        // ── MOCK ────────────────────────────────────────────────
        await new Promise((r) => setTimeout(r, 250));
        const found = mockGetBySlug(slugOrId)
          || mockProperties.find((p) => p.id === parseInt(slugOrId));
        setProperty(found || null);

      } catch (err) {
        console.error("[useProperty]", err);
        setError(err.message);
        const found = mockGetBySlug(slugOrId)
          || mockProperties.find((p) => p.id === parseInt(slugOrId));
        setProperty(found || null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slugOrId]);

  return { property, loading, error };
}

// ── Helpers Tokko ─────────────────────────────────────────────────
function tokkoOperationType(op) {
  const map = { venta: 1, alquiler: 2, "alquiler temporario": 3 };
  return map[op] || "";
}

function tokkoPropertyType(type) {
  const map = {
    departamento: "1,13", casa: "2,14", oficina: "5",
    local: "4", terreno: "7", cochera: "8", galpon: "6", campo: "9", ph: "3",
  };
  return map[type] || "";
}

function extractIdFromSlug(slug) {
  if (!slug) return null
  // Si es número directo
  if (!isNaN(parseInt(slug)) && String(parseInt(slug)) === String(slug)) return parseInt(slug)
  // Si es slug tipo "titulo-de-propiedad-123"
  const parts   = String(slug).split("-")
  const lastNum = parts.reverse().find((p) => /^\d+$/.test(p))
  return lastNum ? parseInt(lastNum) : null
}