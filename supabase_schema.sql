-- ESQUEMA DE BASE DE DATOS: FACTORÍA DE GUIONES (VSL/MASTERCLASS)
-- Diseñado para Supabase / PostgreSQL (Silver Platter para Lovable deployment)

-- 1. Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Tabla de Clientes / Configuraciones de Negocio
-- Permite guardar los DatosCliente para regenerar guiones sin volver a llenar el formulario.
CREATE TABLE IF NOT EXISTS public.configs_cliente (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    nombre_negocio TEXT NOT NULL,
    avatar_objetivo TEXT,
    problemas_principal TEXT,
    propuesta_unica TEXT,
    gran_promesa TEXT,
    nicho_mercado TEXT,
    tema_ghl TEXT,
    novedades_ghl TEXT,
    problema_antiguo TEXT,
    solucion_tech TEXT,
    ideas_contenido TEXT,
    tono_comunicacion TEXT,
    objetivo_comunicacion TEXT,
    duracion_masterclass TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Tabla de Guiones Generados
-- Almacena los bloques crudos y los metadatos de conversión.
CREATE TABLE IF NOT EXISTS public.scripts_generados (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_id UUID REFERENCES public.configs_cliente(id) ON DELETE CASCADE,
    tipo_contenido TEXT NOT NULL CHECK (tipo_contenido IN ('vsl', 'reel', 'masterclass', 'soap_opera')),
    formato_json JSONB NOT NULL, -- Almacena array de BloqueVSL [{id, tipo, titulo, texto, ...}]
    hooks_json JSONB, -- Almacena hookA, hookB, hookC si existen
    puntuacion_auditoria FLOAT, -- Promedio general de la auditoría Ouroboros
    metadata_auditoria JSONB, -- Detalles de la auditoria (bloques debiles, sugerencias)
    es_favorito BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Seguridad: Row Level Security (RLS)
ALTER TABLE public.configs_cliente ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scripts_generados ENABLE ROW LEVEL SECURITY;

-- Políticas para configs_cliente: Solo el dueño puede ver/editar sus configs
CREATE POLICY "Usuarios pueden ver sus propias configuraciones"
ON public.configs_cliente FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden crear sus propias configuraciones"
ON public.configs_cliente FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden actualizar sus propias configuraciones"
ON public.configs_cliente FOR UPDATE
USING (auth.uid() = user_id);

-- Políticas para scripts_generados: Relacionadas a la config del usuario
CREATE POLICY "Usuarios pueden ver sus propios guiones"
ON public.scripts_generados FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.configs_cliente 
        WHERE id = public.scripts_generados.config_id 
        AND user_id = auth.uid()
    )
);

CREATE POLICY "Usuarios pueden crear sus propios guiones"
ON public.scripts_generados FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.configs_cliente 
        WHERE id = public.scripts_generados.config_id 
        AND user_id = auth.uid()
    )
);

-- 5. Índices para rendimiento
CREATE INDEX IF NOT EXISTS idx_scripts_config_id ON public.scripts_generados(config_id);
CREATE INDEX IF NOT EXISTS idx_configs_user_id ON public.configs_cliente(user_id);
CREATE INDEX IF NOT EXISTS idx_scripts_tipo ON public.scripts_generados(tipo_contenido);

-- 6. Trigger para actualización automática de updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
BEFORE UPDATE ON public.configs_cliente
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

COMMENT ON TABLE public.scripts_generados IS 'Almacén central de guiones estratégicos generados por la IA de AD Media Solution.';
