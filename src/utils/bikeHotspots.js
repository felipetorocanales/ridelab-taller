export const BIKE_HOTSPOT_DEFINITIONS = [
  // Fondo del Taller (Herramientas, Repuestos y Ropa)
  {
    id: "herramientas",
    group: "taller",
    label: "Herramientas & Taller",
    shortLabel: "Herramientas",
    subtitle: "Herramientas, equipamiento y soporte",
    x: 17.2,
    y: 21.0,
    placement: "right-top",
    svgPart: "herramientas",
    match: (s) => s.category === "herramientas",
  },
  {
    id: "repuestos",
    group: "taller",
    label: "Repuestos & Insumos",
    shortLabel: "Repuestos",
    subtitle: "Pastillas, válvulas, piezas y consumibles",
    x: 50.0,
    y: 14.0,
    placement: "right-top",
    svgPart: "repuestos",
    match: (s) => s.category === "repuestos",
  },
  {
    id: "ropa",
    group: "taller",
    label: "Ropa & Merch",
    shortLabel: "Ropa",
    subtitle: "Jerseys, guantes, cascos y equipamiento rider",
    x: 82.8,
    y: 21.0,
    placement: "left-top",
    svgPart: "ropa",
    match: (s) => s.category === "ropa",
  },

  // Bicicleta Enduro (Componentes)
  {
    id: "mantencion",
    group: "bici",
    label: "Cuadro & Suspensión",
    shortLabel: "Suspensión",
    subtitle: "Mantención integral y pivotes",
    x: 51.3,
    y: 50.7,
    placement: "right-mid",
    svgPart: "frame",
    match: (s) => s.category === "mantencion",
  },
  {
    id: "frenos",
    group: "bici",
    label: "Frenos Hidráulicos",
    shortLabel: "Frenos",
    subtitle: "Purgado, pistones y discos",
    x: 74.2,
    y: 65.9,
    placement: "left-mid",
    svgPart: "brakes",
    match: (s) => s.category === "frenos",
  },
  {
    id: "ruedas",
    group: "bici",
    label: "Ruedas & Enrayado",
    shortLabel: "Ruedas",
    subtitle: "Armado, tensión y centrado",
    x: 15.2,
    y: 51.9,
    placement: "right-mid",
    svgPart: "wheels",
    match: (s) => s.category === "ruedas",
  },
  {
    id: "tubeless",
    group: "bici",
    label: "Tubeless & Sellado",
    shortLabel: "Tubeless",
    subtitle: "Cinta, válvulas y líquido sellante",
    x: 86.3,
    y: 83.3,
    placement: "left-bottom",
    svgPart: "tubeless",
    match: (s) => s.category === "tubeless" || s.category === "neumaticos",
  },
  {
    id: "mazas",
    group: "bici",
    label: "Mazas & Rodamientos",
    shortLabel: "Mazas",
    subtitle: "Desarme, núcleo y rodamientos",
    x: 22.5,
    y: 68.9,
    placement: "right-bottom",
    svgPart: "hubs",
    match: (s) =>
      s.category === "rodamientos" &&
      !/(motor|eje central|pedalier)/i.test(s.name || ""),
  },
  {
    id: "motor",
    group: "bici",
    label: "Motor / Eje Central",
    shortLabel: "Eje Central",
    subtitle: "Limpieza, lubricación y ajuste",
    x: 44.4,
    y: 71.1,
    placement: "right-bottom",
    svgPart: "bb",
    match: (s) =>
      s.category === "rodamientos" &&
      /(motor|eje central|pedalier)/i.test(s.name || ""),
  },
  {
    id: "ajustes",
    group: "bici",
    label: "Transmisión & Ajustes",
    shortLabel: "Cambios",
    subtitle: "Calibración fina y puesta a punto",
    x: 27.7,
    y: 81.1,
    placement: "right-bottom",
    svgPart: "drivetrain",
    match: (s) => s.category === "ajustes",
  },
];

export const VALID_HOTSPOT_IDS = new Set(
  BIKE_HOTSPOT_DEFINITIONS.map((def) => def.id)
);

export const HOTSPOT_ZONE_GROUPS = {
  bici: BIKE_HOTSPOT_DEFINITIONS.filter((def) => def.group === "bici"),
  taller: BIKE_HOTSPOT_DEFINITIONS.filter((def) => def.group === "taller"),
};

export function getHotspotDefinitionById(zoneId) {
  if (!zoneId) return null;
  return BIKE_HOTSPOT_DEFINITIONS.find((def) => def.id === zoneId) || null;
}

export function getAutoHotspotZoneId(service) {
  if (!service) return null;
  const matched = BIKE_HOTSPOT_DEFINITIONS.find((def) => def.match(service));
  return matched ? matched.id : null;
}

export function resolveServiceHotspotZone(service) {
  if (!service) return null;
  const manual = (service.hotspotZone || "").trim();
  if (manual === "none") return null;
  if (manual && VALID_HOTSPOT_IDS.has(manual)) return manual;
  return getAutoHotspotZoneId(service);
}

export function buildBikeHotspots(services = []) {
  return BIKE_HOTSPOT_DEFINITIONS.map((def) => ({
    ...def,
    services: services.filter((s) => resolveServiceHotspotZone(s) === def.id),
  })).filter((zone) => zone.services.length > 0);
}
