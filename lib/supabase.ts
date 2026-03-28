// lib/supabase.ts
// Cliente de Supabase para VSL Generator Pro
// Nota: Lovable auto-configura las variables de entorno SUPABASE_URL y SUPABASE_ANON_KEY 
// cuando habilitas el "Backend-as-a-Service" en su dashboard.

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Persiste un guion generado en la base de datos de Lovable.
 */
export async function guardarGuionGenerated(userId: string, datos: any, guion: any, auditoria?: any) {
  try {
    // 1. Guardar o actualizar la configuración del cliente
    const { data: config, error: configError } = await supabase
      .from('configs_cliente')
      .upsert({
        user_id: userId,
        nombre_negocio: datos.nombreNegocio,
        avatar_objetivo: datos.avatarObjetivo,
        problemas_principal: datos.problemasPrincipal,
        propuesta_unica: datos.propuestaUnica,
        gran_promesa: datos.granPromesa,
        nicho_mercado: datos.nichoMercado,
        tema_ghl: datos.temaGHL,
        novedades_ghl: datos.novedadesGHL,
        problema_antiguo: datos.problemaAntiguo,
        solucion_tech: datos.solucionTech,
        ideas_contenido: datos.ideasContenido,
        tono_comunicacion: datos.tonoComunicacion,
        objetivo_comunicacion: datos.objetivoComunicacion,
        duracion_masterclass: datos.duracionMasterclass
      }, { onConflict: 'nombre_negocio,user_id' })
      .select()
      .single();

    if (configError) throw configError;

    // 2. Guardar el guion resultante
    const { error: scriptError } = await supabase
      .from('scripts_generados')
      .insert({
        config_id: config.id,
        tipo_contenido: datos.tipoContenido || 'masterclass',
        formato_json: guion.bloques,
        hooks_json: { hookA: guion.hookA, hookB: guion.hookB, hookC: guion.hookC },
        puntuacion_auditoria: auditoria?.promedioGeneral || 0,
        metadata_auditoria: auditoria
      });

    if (scriptError) throw scriptError;
    return { success: true };
  } catch (err) {
    console.error('[Supabase Save Error]:', err);
    return { success: false, error: err };
  }
}
