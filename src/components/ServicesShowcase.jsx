import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bike,
  Calendar,
  Check,
  ChevronRight,
  CircleDot,
  Cog,
  Disc,
  Droplets,
  Hammer,
  Info,
  Package,
  Settings,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { formatCLP } from "../services/storage";
import InteractiveBikeExplorer from "./InteractiveBikeExplorer";
import {
  CATEGORY_META,
  getCategoryMeta,
  parseServiceDescription,
  parseServicePrice,
  sortServicesByCategory,
} from "../utils/serviceDisplay";

const ICON_MAP = {
  wrench: Wrench,
  disc: Disc,
  circle: CircleDot,
  droplets: Droplets,
  cog: Cog,
  sliders: SlidersHorizontal,
  settings: Settings,
  hammer: Hammer,
  package: Package,
  shirt: Shirt,
  sparkles: Sparkles,
};

function CategoryIcon({ iconKey, className = "h-3.5 w-3.5" }) {
  const Icon = ICON_MAP[iconKey] || Wrench;
  return <Icon className={className} />;
}

function FeaturedServiceIcon({ service, className = "h-4 w-4" }) {
  const text = `${service?.name || ""} ${service?.description || ""}`.toLowerCase();
  if (text.includes("e-bike") || text.includes("ebike") || text.includes("eléctric")) {
    return <Zap className={className} />;
  }
  return <Bike className={className} />;
}

function PriceDisplay({ priceInfo, variant = "card" }) {
  const isModal = variant === "modal";

  if (priceInfo.mode === "multi") {
    return (
      <div
        className={`flex flex-wrap gap-1.5 ${
          isModal
            ? "mt-3"
            : "mt-3 rounded-xl border border-amber-200/75 bg-amber-50/70 p-2"
        }`}
      >
        {priceInfo.variants.map((item, idx) => (
          <span
            key={idx}
            className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold tabular-nums leading-tight ${
              isModal
                ? "border border-amber-400/30 bg-amber-500/15 text-amber-200"
                : "border border-amber-200/90 bg-white text-amber-950 shadow-[0_1px_1px_rgba(28,27,24,0.03)]"
            }`}
          >
            {item}
          </span>
        ))}
      </div>
    );
  }

  if (priceInfo.mode === "note") {
    return (
      <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span
          className={`font-black tracking-tight tabular-nums ${
            isModal ? "text-2xl text-amber-400" : "text-lg text-stone-900"
          }`}
        >
          {priceInfo.main}
        </span>
        <span
          className={`text-[11px] font-medium leading-snug ${
            isModal ? "text-stone-300" : "text-stone-500"
          }`}
        >
          {priceInfo.note}
        </span>
      </div>
    );
  }

  return (
    <div className="mt-3 flex items-baseline gap-1.5">
      {priceInfo.prefix ? (
        <span
          className={`text-[11px] font-bold uppercase tracking-wider ${
            isModal ? "text-amber-300/80" : "text-amber-800/80"
          }`}
        >
          {priceInfo.prefix}
        </span>
      ) : null}
      <span
        className={`font-black tracking-tight tabular-nums ${
          isModal
            ? "text-2xl text-amber-400"
            : "inline-flex items-center rounded-lg border border-amber-200/80 bg-amber-50/90 px-2.5 py-0.5 text-[15px] text-amber-950"
        }`}
      >
        {priceInfo.main}
      </span>
    </div>
  );
}

function ServiceCard({ service, featured = false, onOpenDetail, onSelectToBook }) {
  const meta = getCategoryMeta(service.category);
  const parsed = useMemo(() => parseServiceDescription(service.description), [service.description]);
  const priceInfo = useMemo(
    () => parseServicePrice(service.price, service.priceLabel, formatCLP),
    [service.price, service.priceLabel]
  );

  const canBookDirectly = service.showInBooking !== false;
  const fullTextLower = `${service.name || ""} ${service.description || ""}`.toLowerCase();
  const featuredTag =
    parsed.bulletCount > 0
      ? `${parsed.bulletCount} puntos incluidos`
      : fullTextLower.includes("desarme")
      ? "Desarme completo"
      : "Servicio integral";

  const handleCardClick = () => {
    if (parsed.hasMoreDetail) {
      onOpenDetail(service);
    }
  };

  return (
    <article
      onClick={handleCardClick}
      className={`group flex flex-col rounded-2xl border bg-white p-4 sm:p-5 transition-all duration-200 ${
        featured
          ? "border-stone-200/95 border-t-[3px] border-t-amber-600 shadow-[0_3px_14px_rgba(28,27,24,0.05)]"
          : "border-stone-200/90 shadow-[0_1px_4px_rgba(28,27,24,0.03)]"
      } ${
        parsed.hasMoreDetail
          ? "cursor-pointer hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
          : "hover:border-stone-300"
      }`}
    >
      {/* Top Category & Metadata Row */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-tight ${
            featured
              ? "border border-amber-200/90 bg-amber-50 text-amber-900"
              : "bg-stone-100 text-stone-700"
          }`}
        >
          {featured ? (
            <FeaturedServiceIcon service={service} className="h-3.5 w-3.5 text-amber-700" />
          ) : (
            <CategoryIcon iconKey={meta.iconKey} className="h-3.5 w-3.5 text-amber-700" />
          )}
          {meta.shortLabel}
        </span>

        {featured ? (
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
            {featuredTag}
          </span>
        ) : parsed.bulletCount > 0 ? (
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
            {parsed.bulletCount} puntos
          </span>
        ) : parsed.hasImportant ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
            <Info className="h-3 w-3" />
            Info técnica
          </span>
        ) : null}
      </div>

      {/* Service Title */}
      <h3 className="mt-3 text-[15px] sm:text-base font-extrabold leading-snug text-stone-900">
        {service.name}
      </h3>

      {/* Dedicated Price Area (zero horizontal collision) */}
      <PriceDisplay priceInfo={priceInfo} variant="card" />

      {/* Clean 2-Line Teaser */}
      {parsed.summary ? (
        <p className="mt-2.5 mb-4 text-xs leading-relaxed text-stone-500 line-clamp-2">
          {parsed.summary}
        </p>
      ) : (
        <div className="mb-4" />
      )}

      {/* Card Footer Actions */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-stone-100 pt-3.5">
        {parsed.hasMoreDetail ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(service);
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 transition hover:text-amber-950"
          >
            <span>Ver qué incluye</span>
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        ) : (
          <span className="text-[11px] font-medium text-stone-400">Servicio directo</span>
        )}

        {onSelectToBook ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectToBook(service);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
              featured
                ? "bg-stone-900 text-white shadow-sm hover:bg-stone-800"
                : "bg-stone-100 text-stone-800 hover:bg-stone-900 hover:text-white"
            }`}
          >
            <span>{canBookDirectly ? "Agendar" : "Consultar"}</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        ) : null}
      </div>
    </article>
  );
}

function ServiceDetailModal({ service, onClose, onSelectToBook }) {
  const meta = getCategoryMeta(service.category);
  const parsed = useMemo(() => parseServiceDescription(service.description), [service.description]);
  const priceInfo = useMemo(
    () => parseServicePrice(service.price, service.priceLabel, formatCLP),
    [service.price, service.priceLabel]
  );
  const canBookDirectly = service.showInBooking !== false;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-detail-title"
    >
      <div
        className="animate-sheet-in flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-stone-200/80 bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dark Carbon Header */}
        <div className="relative bg-stone-900 px-5 py-5 text-white sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300">
              <CategoryIcon iconKey={meta.iconKey} className="h-3.5 w-3.5" />
              {meta.label}
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ficha del servicio"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-stone-300 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <h3
            id="service-detail-title"
            className="mt-3 text-lg font-black leading-snug tracking-tight text-white sm:text-xl"
          >
            {service.name}
          </h3>

          <PriceDisplay priceInfo={priceInfo} variant="modal" />
        </div>

        {/* Scrollable Technical Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {parsed.subtitle ? (
            <p className="text-sm font-bold text-stone-900">{parsed.subtitle}</p>
          ) : null}

          {parsed.blocks.map((block, idx) => {
            if (block.type === "bullets") {
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-stone-200/80 bg-[#f7f5f0] p-4"
                >
                  <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-amber-900">
                    {block.title || "Incluye"}
                  </p>
                  <ul className="space-y-2">
                    {block.items.map((item, itemIdx) => (
                      <li
                        key={itemIdx}
                        className="flex items-start gap-2.5 text-[13px] leading-relaxed text-stone-700"
                      >
                        <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-amber-600/15 text-amber-800">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }

            if (block.type === "important") {
              return (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-2xl border border-amber-200/90 bg-amber-50 p-3.5"
                >
                  <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-700" />
                  <div className="text-xs leading-relaxed text-amber-950">
                    <span className="font-extrabold">Importante: </span>
                    <span>{block.text}</span>
                  </div>
                </div>
              );
            }

            return (
              <p key={idx} className="text-[13px] leading-relaxed text-stone-600 sm:text-sm">
                {block.text}
              </p>
            );
          })}
        </div>

        {/* Sticky Footer CTA */}
        <div className="flex items-center justify-between gap-3 border-t border-stone-200/80 bg-stone-50 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-3.5 py-2.5 text-xs font-bold text-stone-600 transition hover:bg-stone-200/70 hover:text-stone-900"
          >
            Cerrar
          </button>

          {onSelectToBook ? (
            <button
              type="button"
              onClick={() => {
                onSelectToBook(service);
                onClose();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-stone-800 active:scale-95 sm:text-sm"
            >
              <Calendar className="h-4 w-4 text-amber-400" />
              <span>{canBookDirectly ? "Agendar este servicio" : "Consultar y agendar"}</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function ServicesShowcase({ services = [], onSelectServiceToBook }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeService, setActiveService] = useState(null);

  useEffect(() => {
    if (!activeService) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveService(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeService]);

  const orderedServices = useMemo(() => sortServicesByCategory(services), [services]);

  const categoryTabs = useMemo(() => {
    const counts = new Map();
    for (const srv of orderedServices) {
      const key = CATEGORY_META[srv.category] ? srv.category : "otro";
      counts.set(key, (counts.get(key) || 0) + 1);
    }

    const tabs = [{ value: "all", label: "Todos", count: orderedServices.length, iconKey: null }];
    const presentCategories = Array.from(counts.keys()).sort(
      (a, b) => getCategoryMeta(a).order - getCategoryMeta(b).order
    );

    for (const cat of presentCategories) {
      const meta = getCategoryMeta(cat);
      tabs.push({
        value: cat,
        label: meta.label,
        count: counts.get(cat),
        iconKey: meta.iconKey,
      });
    }
    return tabs;
  }, [orderedServices]);

  const activeCategory =
    selectedCategory !== "all" && categoryTabs.some((t) => t.value === selectedCategory)
      ? selectedCategory
      : "all";

  const filteredServices = useMemo(() => {
    if (activeCategory === "all") return orderedServices;
    return orderedServices.filter(
      (s) => (CATEGORY_META[s.category] ? s.category : "otro") === activeCategory
    );
  }, [orderedServices, activeCategory]);

  const featuredMantenciones = useMemo(
    () => orderedServices.filter((s) => s.category === "mantencion"),
    [orderedServices]
  );
  const specializedServices = useMemo(
    () => orderedServices.filter((s) => s.category !== "mantencion"),
    [orderedServices]
  );

  const showTwoTierLayout =
    activeCategory === "all" &&
    featuredMantenciones.length > 0 &&
    specializedServices.length > 0;

  return (
    <section id="servicios" className="scroll-mt-20">
      {/* Section Header */}
      <div className="mx-auto mb-7 max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-900">
          <Wrench className="h-3 w-3 text-amber-700" />
          Catálogo de taller
        </span>
        <h2 className="mt-2.5 text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
          Nuestros Servicios & Especialidades
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-stone-500 sm:text-sm">
          Toca cualquier servicio para revisar su ficha técnica completa o agenda directo en 1 clic.
        </p>
      </div>

      {orderedServices.length === 0 ? (
        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 text-center text-xs text-stone-500">
          Consulta por nuestros servicios disponibles en el formulario de agendamiento.
        </div>
      ) : (
        <div className="space-y-8">
          <InteractiveBikeExplorer
            services={orderedServices}
            onOpenDetail={setActiveService}
            onSelectToBook={onSelectServiceToBook}
          />

          {/* Category Filter Bar */}
          {categoryTabs.length > 2 ? (
            <div
              role="tablist"
              aria-label="Filtrar servicios por categoría"
              className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
            >
              {categoryTabs.map((tab) => {
                const isActive = activeCategory === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(tab.value)}
                    className={`inline-flex flex-shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      isActive
                        ? "bg-stone-900 text-white shadow-sm"
                        : "border border-stone-200 bg-white text-stone-600 hover:border-amber-300 hover:text-stone-900"
                    }`}
                  >
                    {tab.iconKey ? (
                      <CategoryIcon
                        iconKey={tab.iconKey}
                        className={`h-3.5 w-3.5 ${isActive ? "text-amber-400" : "text-amber-700"}`}
                      />
                    ) : null}
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                        isActive ? "bg-white/15 text-amber-200" : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {showTwoTierLayout ? (
            <div className="space-y-9">
              {/* Tier 1: Flagship Mantenciones */}
              <div>
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="h-5 w-1.5 rounded-full bg-amber-600" />
                  <div>
                    <h3 className="text-sm font-black tracking-tight text-stone-900 sm:text-base">
                      Mantenciones Completas
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      Desarme, limpieza profunda y diagnóstico integral
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {featuredMantenciones.map((service) => (
                    <ServiceCard
                      key={service.id || service.code || service.name}
                      service={service}
                      featured
                      onOpenDetail={setActiveService}
                      onSelectToBook={onSelectServiceToBook}
                    />
                  ))}
                </div>
              </div>

              {/* Tier 2: Specialized Services */}
              <div>
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="h-5 w-1.5 rounded-full bg-stone-400" />
                  <div>
                    <h3 className="text-sm font-black tracking-tight text-stone-900 sm:text-base">
                      Servicios Especializados & Ajustes
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      Frenos, ruedas, tubeless, mazas y calibraciones
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {specializedServices.map((service) => (
                    <ServiceCard
                      key={service.id || service.code || service.name}
                      service={service}
                      onOpenDetail={setActiveService}
                      onSelectToBook={onSelectServiceToBook}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service) => (
                <ServiceCard
                  key={service.id || service.code || service.name}
                  service={service}
                  featured={activeCategory === "mantencion"}
                  onOpenDetail={setActiveService}
                  onSelectToBook={onSelectServiceToBook}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeService ? (
        <ServiceDetailModal
          service={activeService}
          onClose={() => setActiveService(null)}
          onSelectToBook={onSelectServiceToBook}
        />
      ) : null}
    </section>
  );
}
