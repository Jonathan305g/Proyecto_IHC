BEGIN;
CREATE TABLE IF NOT EXISTS public.evaluacion_estudios (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 plan_id BIGINT NOT NULL REFERENCES public.planes(id),
 nombre VARCHAR(180) NOT NULL,
 interfaz VARCHAR(180) NOT NULL,
 contexto TEXT NOT NULL,
 referencia TEXT NOT NULL DEFAULT '',
 solicitud_id UUID NOT NULL,
 solicitud_huella VARCHAR(64) NOT NULL,
 metodos JSONB NOT NULL,
 version INTEGER NOT NULL DEFAULT 1 CHECK(version>0),
 trabajo_id UUID, trabajo_hasta TIMESTAMPTZ,
 creado_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
 actualizado_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
 UNIQUE(id,plan_id), UNIQUE(plan_id,solicitud_id),
 CHECK(jsonb_typeof(metodos)='array' AND jsonb_array_length(metodos) BETWEEN 1 AND 12)
);
CREATE TABLE IF NOT EXISTS public.evaluacion_capturas (
 id UUID PRIMARY KEY,
 estudio_id BIGINT NOT NULL,
 plan_id BIGINT NOT NULL,
 titulo VARCHAR(180) NOT NULL,
 mime VARCHAR(30) NOT NULL CHECK(mime IN ('image/png','image/jpeg')),
 contenido BYTEA NOT NULL CHECK(octet_length(contenido) BETWEEN 24 AND 1048576),
 huella VARCHAR(64) NOT NULL,
 creada_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
 FOREIGN KEY(estudio_id,plan_id) REFERENCES public.evaluacion_estudios(id,plan_id) ON DELETE CASCADE,
 UNIQUE(estudio_id,huella)
);
CREATE TABLE IF NOT EXISTS public.evaluacion_filas (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 estudio_id BIGINT NOT NULL,
 plan_id BIGINT NOT NULL,
 codigo VARCHAR(50) NOT NULL,
 definicion JSONB NOT NULL,
 estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK(estado IN ('pendiente','cumple','no_cumple','no_aplica','no_verificable')),
 tarea_id BIGINT,
 evidencia TEXT NOT NULL DEFAULT '',
 observacion TEXT NOT NULL DEFAULT '',
 mejora TEXT NOT NULL DEFAULT '',
 criterio_aceptacion TEXT NOT NULL DEFAULT '',
 severidad SMALLINT NOT NULL DEFAULT 0 CHECK(severidad BETWEEN 0 AND 4),
 captura_ids JSONB NOT NULL DEFAULT '[]',
 resultado_ids JSONB NOT NULL DEFAULT '[]',
 propuesta_ia JSONB,
 revisado_en TIMESTAMPTZ,
 historia_id BIGINT REFERENCES public.historias(id),
 FOREIGN KEY(estudio_id,plan_id) REFERENCES public.evaluacion_estudios(id,plan_id) ON DELETE CASCADE,
 FOREIGN KEY(tarea_id,plan_id) REFERENCES public.tareas(id,plan_id),
 UNIQUE(estudio_id,codigo), UNIQUE(id,plan_id)
);
CREATE TABLE IF NOT EXISTS public.evaluacion_cuestionarios (
 sesion_id BIGINT PRIMARY KEY,
 plan_id BIGINT NOT NULL,
 sus JSONB NOT NULL DEFAULT '[null,null,null,null,null,null,null,null,null,null]',
 seq JSONB NOT NULL DEFAULT '[]',
 version INTEGER NOT NULL DEFAULT 1 CHECK(version>0),
 actualizado_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
 FOREIGN KEY(sesion_id,plan_id) REFERENCES public.sesiones(id,plan_id),
 CHECK(jsonb_typeof(sus)='array' AND jsonb_array_length(sus)=10),
 CHECK(jsonb_typeof(seq)='array')
);
CREATE TABLE IF NOT EXISTS public.evaluacion_ejecuciones (
 id UUID PRIMARY KEY,
 estudio_id BIGINT NOT NULL,
 plan_id BIGINT NOT NULL,
 solicitud_id UUID NOT NULL,
 operacion VARCHAR(20) NOT NULL CHECK(operacion IN ('analizar','prototipo')),
 huella VARCHAR(64) NOT NULL,
 estado VARCHAR(20) NOT NULL CHECK(estado IN ('en_curso','completado','fallido')),
 modelo VARCHAR(120),
 error_codigo VARCHAR(50),
 resultado JSONB,
 iniciado_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
 terminado_en TIMESTAMPTZ,
 FOREIGN KEY(estudio_id,plan_id) REFERENCES public.evaluacion_estudios(id,plan_id) ON DELETE CASCADE,
 UNIQUE(estudio_id,operacion,solicitud_id)
);
CREATE TABLE IF NOT EXISTS public.evaluacion_prototipos (
 id UUID PRIMARY KEY,
 estudio_id BIGINT NOT NULL,
 plan_id BIGINT NOT NULL,
 version_fuente INTEGER NOT NULL,
 fuentes JSONB NOT NULL,
 especificacion JSONB NOT NULL,
 modelo VARCHAR(120) NOT NULL,
 creado_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
 FOREIGN KEY(estudio_id,plan_id) REFERENCES public.evaluacion_estudios(id,plan_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_evaluacion_estudios_plan ON public.evaluacion_estudios(plan_id);
CREATE INDEX IF NOT EXISTS idx_evaluacion_filas_plan ON public.evaluacion_filas(plan_id,estudio_id);
CREATE INDEX IF NOT EXISTS idx_evaluacion_filas_tarea ON public.evaluacion_filas(tarea_id,plan_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_evaluacion_filas_historia ON public.evaluacion_filas(historia_id);
CREATE INDEX IF NOT EXISTS idx_evaluacion_capturas_estudio ON public.evaluacion_capturas(estudio_id,plan_id);
CREATE INDEX IF NOT EXISTS idx_evaluacion_cuestionarios_plan ON public.evaluacion_cuestionarios(plan_id);
CREATE INDEX IF NOT EXISTS idx_evaluacion_cuestionarios_sesion ON public.evaluacion_cuestionarios(sesion_id,plan_id);
CREATE INDEX IF NOT EXISTS idx_evaluacion_ejecuciones_estudio ON public.evaluacion_ejecuciones(estudio_id,plan_id);
CREATE INDEX IF NOT EXISTS idx_evaluacion_prototipos_estudio ON public.evaluacion_prototipos(estudio_id,plan_id);
DO $$ DECLARE t TEXT; rol TEXT; BEGIN
 FOREACH t IN ARRAY ARRAY['evaluacion_estudios','evaluacion_capturas','evaluacion_filas','evaluacion_cuestionarios','evaluacion_ejecuciones','evaluacion_prototipos'] LOOP
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC',t);
  FOREACH rol IN ARRAY ARRAY['anon','authenticated'] LOOP
   IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=rol) THEN EXECUTE format('REVOKE ALL ON public.%I FROM %I',t,rol); END IF;
  END LOOP;
 END LOOP;
END $$;
COMMIT;
