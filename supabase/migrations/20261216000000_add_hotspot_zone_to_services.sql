-- ========================================================
-- RIDE LAB TALLER DE MTB - UBICACIÓN EN GRÁFICA INTERACTIVA
-- ========================================================
-- Agrega la columna hotspot_zone a la tabla public.services
-- para guardar en qué parte de la bici o del taller se muestra cada ítem.

ALTER TABLE public.services
ADD COLUMN IF NOT EXISTS hotspot_zone TEXT DEFAULT '';
