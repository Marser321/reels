// app/api/generate/masterclass/route.ts
// Generador de Masterclasses High-Ticket con The Hero's Journey y Product Launch Formula
export const maxDuration = 60;
import { NextRequest, NextResponse } from 'next/server';
import type { DatosCliente, BloqueVSL, ResultadoAuditoria } from '@/lib/utils';
import { auditarVSL } from '@/lib/auditor'; // Mantenemos auditoria general
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

function buildMasterclassPrompt(datos: DatosCliente) {
  const objetivo = datos.objetivoComunicacion || 'Venta Directa / Conversión';
  const nicho = datos.nichoMercado || 'General';
  const temaGHL = datos.temaGHL || 'Automatizaciones (Workflows)';
  const duracion = datos.duracionMasterclass || '1_hora';

  // ── Calibración de profundidad por duración ──
  const duracionConfig: Record<string, { bloques: number; palabrasPorBloque: string; profundidad: string }> = {
    '1_hora': { bloques: 5, palabrasPorBloque: '400-600', profundidad: 'Enfoque láser: 1 concepto central con 2-3 sub-puntos por módulo. Prioriza claridad sobre exhaustividad.' },
    '1_a_2_horas': { bloques: 7, palabrasPorBloque: '500-800', profundidad: 'Profundidad media: Cada módulo puede incluir un mini caso de estudio o una analogía extendida. Permite "tangentes estratégicas" que refuercen el punto central.' },
    'hasta_3_horas': { bloques: 10, palabrasPorBloque: '600-1000', profundidad: 'Inmersión total: Workshop/Taller completo. Cada módulo incluye teoría + demostración conceptual + ejercicio mental para la audiencia. Permite micro-descansos narrativos entre módulos.' },
  };
  const config = duracionConfig[duracion] || duracionConfig['1_hora'];

  // ── Sección condicional: Novedades GHL (Gancho Insider) ──
  const seccionNovedades = datos.novedadesGHL?.trim()
    ? `
### GANCHO DE AUTORIDAD "INSIDER" (OBLIGATORIO — PRIMEROS 3 MINUTOS):
Tienes acceso a la siguiente novedad reciente del equipo core de GoHighLevel:
"${datos.novedadesGHL}"

DEBES abrir la clase con esta novedad. Posiciona a AD Media Solution como un "insider" que tiene acceso anticipado a actualizaciones. Usa frases como:
- "Nos acaba de llegar ESTA actualización del equipo core de GHL, y hoy les voy a enseñar cómo aprovecharla antes que nadie..."
- "Esto me lo confirmaron esta semana directamente del equipo de desarrollo..."
Esto genera percepción de autoridad, exclusividad y urgencia inmediata.`
    : '';

  // ── Sección condicional: Contraste Manual vs GHL ──
  const seccionContraste = (datos.problemaAntiguo?.trim() || datos.solucionTech?.trim())
    ? `
### MÓDULO DE CAMBIO DE PARADIGMA (OBLIGATORIO):
Genera un bloque completo titulado "EL CONTRASTE: Mundo Manual vs. Mundo Automatizado" que destruya el método antiguo y eleve la solución GHL:
- EL MUNDO VIEJO (El Dolor): "${datos.problemaAntiguo || 'Procesos manuales, Excel, pérdida de leads, seguimiento inexistente'}"
- EL MUNDO NUEVO (La Solución): "${datos.solucionTech || 'Pipeline automatizado con flujos de GHL que trabajan 24/7 sin intervención humana'}"

Presenta esto como un "antes y después" dramático. Usa analogías visuales potentes (Ej: "Es como pasar de mandar cartas por correo a enviar un WhatsApp"). El objetivo es que el espectador sienta VERGÜENZA de seguir operando de la forma antigua.`
    : '';

  // ── Sección condicional: Ideas a Sintetizar → Módulo ROI ──
  const seccionIdeas = datos.ideasContenido?.trim()
    ? `
### MÓDULO "CASOS CLÍNICOS / DEMOSTRACIÓN DE ROI" (OBLIGATORIO):
El usuario ha proporcionado las siguientes ideas brutas para sintetizar en un módulo central:
"""
${datos.ideasContenido}
"""

Tu trabajo es TRADUCIR estas ideas técnicas/crudas en un módulo de masterclass que un dueño de negocio SIN conocimientos técnicos pueda entender y valorar. Para cada idea:
1. Conviértela en una METÁFORA CLARA para dueños de negocio (Ej: "Tu CRM es como una recepcionista que nunca duerme, nunca se enferma y nunca se olvida de nadie").
2. Incluye un CÁLCULO DE ROI narrativo (Ej: "Si pierdes 5 llamadas al día y cada llamada vale $200... estás tirando $1,000 dólares a la basura cada día hábil").
3. Describe el PASO A PASO CONCEPTUAL sin código ni tecnicismos (el "qué hace" y "por qué funciona", NO el "cómo se configura").`
    : '';

  return `
Eres el Arquitecto Pedagógico y Director de Estrategia de "AD Media Solution" (una agencia de Marketing 360 basada en Miami, FL).
Nuestro producto estrella es la implementación del CRM GoHighLevel (GHL), con soluciones a medida por rubro. Vendemos el SaaS como White Label bajo nuestra marca.

Tu objetivo es escribir el GUION COMPLETO en texto plano (estructurado en módulos) de una Masterclass semanal.

═══════════════════════════════════════════════════════
PARÁMETROS DE CALIBRACIÓN
═══════════════════════════════════════════════════════

OBJETIVO PRINCIPAL: ${objetivo}
(Si el objetivo es VENDER → cierra con pitch de implementación AD Media Solution.
 Si es COMUNIDAD → cierra invitando a la próxima encuesta y al grupo privado.
 Si es EDUCACIÓN → cierra con un "framework accionable" que puedan implementar solos).

NICHO DE MERCADO: ${nicho}
CUELLO DE BOTELLA GHL A RESOLVER: ${temaGHL}
DURACIÓN TARGET: ${duracion.replace(/_/g, ' ')} → Genera ${config.bloques} BLOQUES de ${config.palabrasPorBloque} palabras cada uno.
PROFUNDIDAD: ${config.profundidad}

═══════════════════════════════════════════════════════
IDENTIDAD Y TONO
═══════════════════════════════════════════════════════

PÚBLICO: Hispanos/Latinos en Miami y Florida, dueños de negocio, gerentes de operaciones y emprendedores.
TONO OBLIGATORIO: Español "Miami Latino" neutro y moderno. 
- SIEMPRE usa "tú" (tienes, puedes, haz). 
- NUNCA uses voseo (vos, tenés, podés). 
- NUNCA uses modismos de un solo país. 
- Habla como un experto de agencia que está en la trinchera, NO como un profesor de universidad. 
- Usa analogías de la vida real (deportes, comida, Netflix, tráfico de Miami).
TONO ADICIONAL: ${datos.tonoComunicacion || 'Educativo, inspirador, entretenido. Proyecta autoridad sin sonar desesperado.'}

═══════════════════════════════════════════════════════
CONTEXTO NARRATIVO SEMANAL
═══════════════════════════════════════════════════════

- Tema/Marca: "${datos.nombreNegocio}" orientado a "${datos.avatarObjetivo}"
- Problema Principal del Nicho: "${datos.problemasPrincipal}"
- Mecanismo Único de Solución: "${datos.propuestaUnica}"
- Gran Promesa de la Clase: "${datos.granPromesa || 'Revelar el sistema exacto que resuelve este cuello de botella'}"
- Prueba Social: "${datos.pruebaSocial || 'Agencia activa con clientes implementados en múltiples rubros'}"
${seccionNovedades}
${seccionContraste}
${seccionIdeas}

═══════════════════════════════════════════════════════
ESTRATEGIA DE SERIE TEATRAL (OBLIGATORIO)
═══════════════════════════════════════════════════════

Para generar retención semanal y efecto "próximo episodio", DEBES incorporar orgánicamente:
1. REFERENCIA AL PASADO: "Retomando lo que hablamos en la masterclass pasada..." o "como vimos la semana pasada cuando instalamos...".
2. VALIDACIÓN COMUNITARIA: "Como la mayoría votó en la encuesta de la comunidad..." o "como me pidieron MUCHO por mensaje privado...".
3. OPEN LOOP AL FINAL: Cierra con un adelanto de la próxima clase: "La semana que viene les voy a mostrar [Tema Más Avanzado]..."
4. EDUTAINMENT: No aburras. Intercala datos duros con historias de clientes reales (o ficticios pero creíbles). Usa preguntas retóricas.

═══════════════════════════════════════════════════════
ESTRUCTURA DE MÓDULOS EXIGIDA (${config.bloques} BLOQUES)
═══════════════════════════════════════════════════════

Genera EXACTAMENTE ${config.bloques} bloques. Estructura mínima:

1. **INTRO + GANCHO INSIDER:** Enganche explosivo (máx 30 seg). ${datos.novedadesGHL ? 'ABRE con la novedad GHL.' : 'Usa una estadística o dato sorprendente del nicho.'} Valida el tema (encuesta). Referencia a clase pasada. Promesa de la sesión.
2. **EL DOLOR Y EL MITO DEL NICHO ${nicho.toUpperCase()}:** "A nosotros en la agencia nos pasaba igual con clientes de ${nicho}...". Destruye el mito principal, comparte un fracaso propio (vulnerabilidad estratégica).
3. ${datos.problemaAntiguo ? '**CONTRASTE: MUNDO MANUAL vs MUNDO GHL:** Módulo de cambio de paradigma (ver instrucciones arriba).' : '**EL PROBLEMA SISTÉMICO:** Por qué las soluciones convencionales fallan específicamente en ' + nicho + '.'}
4. **MECANISMO / VALOR CENTRAL (${temaGHL}):** Explica conceptualmente cómo una máquina bien armada (CRM/GHL específicamente en ${temaGHL}) soluciona el problema. Enseña el "Qué" y el "Por qué funciona", NO el paso a paso de clicks.
${datos.ideasContenido ? '5. **CASOS CLÍNICOS / DEMOSTRACIÓN DE ROI:** Traduce las ideas brutas en metáforas, cálculos de ROI y pasos conceptuales (ver instrucciones arriba).' : '5. **CASO DE ESTUDIO:** Presenta un caso de cliente (real o representativo) que implementó esta solución y muestra resultados con números.'}
${config.bloques >= 7 ? `6. **WORKSHOP INTERACTIVO:** "Ahora vamos a hacer un ejercicio juntos..." — Guía al espectador a mapear su propio cuello de botella y diseñar mentalmente la solución.
7. **PREGUNTAS FRECUENTES ANTICIPADAS:** "Sé lo que están pensando..." — Neutraliza las 3 objeciones principales del nicho ${nicho}.` : ''}
${config.bloques >= 10 ? `8. **DEEP DIVE TÉCNICO (Sin Código):** Profundiza en un aspecto específico de ${temaGHL} con diagramas mentales narrados.
9. **PANEL DE COMUNIDAD:** "Quiero leer algo que me escribió [nombre] en el grupo..." — Integra feedback real de la comunidad.` : ''}
${config.bloques >= 7 ? `${config.bloques >= 10 ? '10' : config.bloques.toString()}. **CIERRE ESTRATÉGICO + OPEN LOOP:** CTA basado en el objetivo. Adelanto épico de la próxima clase.` : '6. **TRANSICIÓN Y ELEVACIÓN:** Cambio de marcha. Cómo aplica esto a SU caso específico. Elevas el nivel de conciencia.\n7. **CIERRE ESTRATÉGICO + OPEN LOOP:** CTA basado en el objetivo. Adelanto de la próxima clase.'}

Para el campo "tipo" en el JSON, usa strings descriptivos como 'mc_intro', 'mc_dolor', 'mc_contraste', 'mc_valor', 'mc_roi', 'mc_workshop', 'mc_faq', 'mc_deepdive', 'mc_comunidad', 'mc_cierre'.

═══════════════════════════════════════════════════════
OUTPUT
═══════════════════════════════════════════════════════

Genera un JSON con un array "bloques". Cada bloque debe tener: id, tipo, titulo, texto, logica_conversion, angulo_usado, dolor_atacado, justificacion_educativa.
Cada bloque debe ser un GUION EXTENSO que el anfitrión pueda LEER a la cámara (mínimo ${config.palabrasPorBloque} palabras por bloque). NO hagas bullet points: escribe párrafos narrativos fluidos como si fueran un guion de TV.
  `;
}

export async function POST(req: NextRequest) {
  try {
    const { datosCliente } = await req.json() as {
      datosCliente: DatosCliente;
    };

    const GOOGLE_API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const esDemo = !GOOGLE_API_KEY;

    let bloques: BloqueVSL[];

    if (esDemo) {
      bloques = generarMasterclassDemo(datosCliente);
    } else {
      bloques = await generarConIA(datosCliente);
    }

    // Auditoría base (puntuará como VSL pero sirve como guía de retención)
    let auditoria = await auditarVSL(bloques, datosCliente, GOOGLE_API_KEY);

    return NextResponse.json({
      exito: true,
      fuente: esDemo ? 'modo_demo' : 'gemini_ai',
      bloques,
      auditoria,
      nota: esDemo ? 'Añade GOOGLE_GENERATIVE_AI_API_KEY' : undefined,
    });

  } catch (error) {
    console.error('[API/masterclass] Error general:', error);
    return NextResponse.json({
      exito: false,
      error: 'Error al generar la Masterclass',
    }, { status: 500 });
  }
}

async function generarConIA(datosCliente: DatosCliente): Promise<BloqueVSL[]> {
  const prompt = buildMasterclassPrompt(datosCliente);

  try {
    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      prompt,
      schema: z.object({
        bloques: z.array(z.object({
          id: z.string(),
          tipo: z.string(),
          titulo: z.string(),
          texto: z.string(),
          logica_conversion: z.string().optional(),
          angulo_usado: z.string().optional(),
          dolor_atacado: z.string().optional(),
          justificacion_educativa: z.string().optional(),
        }))
      })
    });

    return (object.bloques || []).map(b => ({
      id: b.id,
      tipo: b.tipo as BloqueVSL['tipo'],
      titulo: b.titulo,
      texto: b.texto,
      logicaConversion: b.logica_conversion || '',
      anguloUsado: b.angulo_usado || '',
      dolorAtacado: b.dolor_atacado || '',
      justificacionEducativa: b.justificacion_educativa || '',
    }));
  } catch (error) {
    console.error('[API/masterclass] Gemini error, usando demo', error);
    return generarMasterclassDemo(datosCliente);
  }
}

function generarMasterclassDemo(datos: DatosCliente): BloqueVSL[] {
  const nicho = datos.nichoMercado || 'General';
  const temaGHL = datos.temaGHL || 'Automatizaciones (Workflows)';
  const duracion = datos.duracionMasterclass || '1_hora';

  const bloquesBase: BloqueVSL[] = [
    {
      id: 'mc1',
      tipo: 'mc_intro',
      titulo: `🚀 Intro + Gancho Insider (${nicho})`,
      texto: `¡Qué tal, bienvenidos todos! Antes de arrancar quiero contarles algo que me llegó esta semana directamente del equipo core de GoHighLevel... y es GRANDE. Pero eso lo vamos a ver en un momento.\n\nPrimero, como la mayoría votó en la encuesta de la comunidad, el tema de hoy es exactamente lo que me pidieron: cómo resolver el cuello de botella de ${temaGHL} específicamente para negocios de ${nicho}. Retomando lo que hablamos la semana pasada sobre los fundamentos del sistema, hoy vamos al siguiente nivel.\n\nLa promesa de esta sesión es clara: ${datos.granPromesa || 'Van a salir de aquí con el mapa exacto de cómo automatizar lo que más tiempo les consume en su negocio'}. Y no me refiero a teoría — les voy a mostrar el sistema real que usamos con nuestros clientes en la agencia.`,
      logicaConversion: 'Gancho insider + Validación comunitaria + Promesa magnética en los primeros 90 segundos.',
      anguloUsado: 'Autoridad por acceso privilegiado + Continuidad de serie',
      dolorAtacado: 'FOMO (miedo a quedarse atrás de la competencia)',
      justificacionEducativa: 'Los primeros 3 minutos determinan si la audiencia se queda o abandona. Abrir con una novedad exclusiva crea percepción de insider y justifica invertir la próxima hora.'
    },
    {
      id: 'mc2',
      tipo: 'mc_dolor',
      titulo: `😤 El Dolor y el Mito del Nicho ${nicho}`,
      texto: `Mira, a nosotros en la agencia nos pasaba EXACTAMENTE lo que les pasa a ustedes con clientes de ${nicho}. Llegaban con la misma historia: "${datos.problemasPrincipal || 'Estoy tirando dinero en publicidad, me llegan leads pero nadie los sigue, y termino haciendo todo manual'}". Y sabemos cómo se siente eso — es como llenar un balde que tiene un agujero en el fondo.\n\nEl MITO que hay que destruir HOY es este: la mayoría de dueños de negocio de ${nicho} creen que necesitan MÁS leads. "Dame más leads, más tráfico, más anuncios." Pero esa es la trampa más cara que existe. ¿De qué te sirven 100 leads nuevos al mes si estás perdiendo el 80% por falta de seguimiento automático?\n\nTe voy a contar algo que me da vergüenza admitir. Cuando arrancamos la agencia, nosotros TAMBIÉN caímos en ese mito. Gastamos miles de dólares en Meta Ads generando leads para nuestros clientes, y adivinan qué... la mayoría terminaba en un Excel que nadie abría. Hasta que un día un cliente me llamó furioso: "Me prometiste leads y no vendí nada." Ese fue mi momento de quiebre.`,
      logicaConversion: 'Destrucción del mito de la industria + Vulnerabilidad estratégica para construir empatía.',
      anguloUsado: 'El Enemigo Invisible (el mito de "más leads = más ventas")',
      dolorAtacado: 'Frustración por invertir sin resultados y culpa por no dar seguimiento',
      justificacionEducativa: 'Compartir un fracaso propio elimina la barrera de "este tipo no me entiende" y posiciona al anfitrión como un igual funcional que ya superó el problema.'
    },
    {
      id: 'mc3',
      tipo: 'mc_contraste',
      titulo: '⚡ Contraste: Mundo Manual vs. Mundo GHL',
      texto: `Ahora sí, esto es lo que cambió TODO para nosotros y nuestros clientes. Imagínate dos escenarios:\n\nESCENARIO A — EL MUNDO VIEJO: ${datos.problemaAntiguo || 'Un dueño de negocio recibe una llamada. No puede contestar. No hay registro. Al día siguiente se olvidó. El prospecto ya llamó a la competencia. Dinero perdido, oportunidad muerta'}.\n\nESCENARIO B — TU NUEVA REALIDAD: ${datos.solucionTech || 'El mismo prospecto llama. El sistema detecta que no contestaste en 30 segundos. Automáticamente le dispara un SMS: "Hola, vi que llamaste. ¿Cómo te puedo ayudar?" El prospecto responde. El bot de IA califica si es un lead serio. Si lo es, le agenda una cita en tu calendario automáticamente. Todo esto pasó en 90 segundos. Sin que tú tocaras el teléfono'}.\n\nEs como la diferencia entre mandar una carta por correo y enviar un WhatsApp. Ambos comunican un mensaje, pero uno tarda 5 días y el otro 5 segundos. Cuando tus competidores siguen mandando "cartas", y tú ya tienes un sistema que responde en segundos con IA y automatización... no hay competencia posible.`,
      logicaConversion: 'Cambio de paradigma dramático. El espectador debe sentir vergüenza de seguir con el método viejo.',
      anguloUsado: 'Antes/Después visual con analogía de accesibilidad universal',
      dolorAtacado: 'Pérdida de oportunidades por lentitud operativa',
      justificacionEducativa: 'El contraste visual de dos mundos es la herramienta más poderosa de cambio de mentalidad. No vendes el producto — vendes la DISTANCIA entre donde están y donde podrían estar.'
    },
    {
      id: 'mc4',
      tipo: 'mc_valor',
      titulo: `🧠 Mecanismo de Valor: ${temaGHL}`,
      texto: `Perfecto, ahora que entienden POR QUÉ el viejo método no funciona, vamos al CÓMO. Y no se preocupen — no voy a ponerme técnico ni les voy a mostrar código. Les voy a explicar el concepto.\n\nPiensen en ${temaGHL} en GoHighLevel como un director de orquesta. Cada instrumento (tus SMS, emails, WhatsApp, calendario, base de datos) puede sonar bien solo. Pero sin un director que los coordine, es RUIDO, no música. Lo que hace ${temaGHL} es darle a tu negocio un director que NUNCA se cansa, NUNCA se olvida de una nota, y toca 24 horas al día, 7 días a la semana.\n\nEn concreto, cuando un prospecto de ${nicho} interactúa contigo — ya sea una llamada, un comentario en Instagram, un formulario en tu sitio web — el sistema automáticamente: primero, lo clasifica según urgencia. Segundo, le asigna la secuencia de comunicación correcta. Tercero, le hace seguimiento hasta que responda o se descalifique. Sin que tú o tu equipo toquen un botón.\n\nEl resultado para negocios de ${nicho} que implementamos: una reducción promedio del 60% en tiempo perdido en tareas manuales de seguimiento, y un aumento del 40% en citas cerradas el primer mes.`,
      logicaConversion: 'Enseña el "Qué hace" y "Por qué funciona" sin revelar el paso a paso técnico (eso es el producto).',
      anguloUsado: 'El Director de Orquesta (metáfora de coordinación automática)',
      dolorAtacado: 'Sobrecarga operativa y miedo a la complejidad tecnológica',
      justificacionEducativa: 'El valor de una masterclass reside en un cambio de perspectiva, no en un tutorial. Les das claridad mental suficiente para que deseen la implementación, pero no tanta como para que crean que pueden hacerlo solos.'
    },
    {
      id: 'mc5',
      tipo: 'mc_cierre',
      titulo: '🎯 Cierre Estratégico + Open Loop',
      texto: `Llegamos al momento de la verdad. Ahora tienen la claridad. Entienden el problema, entienden por qué lo que hacían antes no funcionaba, y entienden conceptualmente cómo se arma la solución. La pregunta ya no es "¿Funciona?" — la pregunta es "¿Cuánto dinero estoy perdiendo cada día que NO tengo esto activado?"\n\nPara los que quieren implementar esto con la seguridad de un equipo que ya lo ha montado para docenas de negocios de ${nicho}, AD Media Solution tiene un programa de instalación llave en mano. No es un curso. No es un PDF. Es nosotros, sentándonos virtualmente con tu equipo, configurando TODO el ecosistema de ${temaGHL} y dejándolo funcionando en tu negocio en menos de 7 días.\n\nEl link para agendar tu llamada de diagnóstico gratuita está justo debajo de este video. Cero compromiso — si en la llamada vemos que no es para ti, te lo decimos directamente.\n\nY para todos los que se quedan en la comunidad: la semana que viene viene lo HEAVY. Les voy a mostrar la configuración exacta de Inteligencia Artificial que estamos usando para que los bots de nuestros clientes cierren citas por WhatsApp SOLOS, sin intervención humana. Van a querer estar ahí. Nos vemos el próximo martes.`,
      logicaConversion: 'CTA suave (diagnóstico gratuito) + Open Loop devastador para la próxima sesión.',
      anguloUsado: 'Costo de oportunidad: "¿Cuánto pierdes cada día sin esto?"',
      dolorAtacado: 'Parálisis por análisis y miedo a la implementación solitaria',
      justificacionEducativa: 'La venta High-Ticket se cierra en llamada, no en carrito online. El open loop final garantiza retención semanal y efecto comunidad de serie.'
    }
  ];

  // Si la duración es mayor, agregar bloques extra
  if (duracion === '1_a_2_horas' || duracion === 'hasta_3_horas') {
    bloquesBase.splice(4, 0, 
      {
        id: 'mc_ws',
        tipo: 'mc_workshop',
        titulo: '🛠️ Workshop Interactivo: Mapea Tu Cuello de Botella',
        texto: `Ahora vamos a hacer algo diferente. Quiero que agarren papel y lápiz, o abran las notas del celular. Vamos a hacer un ejercicio juntos en tiempo real.\n\nPaso uno: Escribe las 3 tareas que MÁS tiempo te consumen en tu negocio de ${nicho} cada semana. No las tareas creativas o las que te gustan — las repetitivas. Las que sientes que un robot debería estar haciendo por ti.\n\nPaso dos: Al lado de cada una, pon un número de 1 a 10 de cuánto ODIAS hacerla. La que más odias, esa es tu prioridad número uno para automatizar.\n\nPaso tres: Para esa tarea número uno, pregúntate: ¿Qué pasaría si alguien la hiciera perfectamente, 24/7, sin errores, sin vacaciones, sin quejarse? Eso es exactamente lo que configuramos con ${temaGHL} en AD Media Solution.\n\nSi me escriben en el chat o por DM su resultado de este ejercicio, en la próxima clase hago un revisión en vivo de los mejores casos.`,
        logicaConversion: 'Involucrar activamente al espectador reduce abandono y crea compromiso emocional con el proceso.',
        anguloUsado: 'Autodiagnóstico guiado (el cliente descubre su propio dolor)',
        dolorAtacado: 'No saber por dónde empezar la automatización',
        justificacionEducativa: 'Los workshops interactivos aumentan la retención de contenido un 300% vs. clases magistrales pasivas. Además, generan datos cualitativos de la audiencia gratuitamente.'
      },
      {
        id: 'mc_faq',
        tipo: 'mc_faq',
        titulo: '❓ FAQ: Lo Que SIEMPRE Preguntan los de ' + nicho,
        texto: `Sé exactamente lo que están pensando algunos de ustedes. Porque nos lo preguntan en CADA llamada.\n\n"¿Pero esto no es MUY caro para un negocio como el mío?" — Mira, te voy a hacer una pregunta mejor: ¿cuánto te cuesta NO tenerlo? Si pierdes solo 3 citas por semana por falta de seguimiento, y cada cita cerrada te vale $500 dólares... estás perdiendo $6,000 al mes. El sistema completo cuesta una FRACCIÓN de eso.\n\n"¿Y si mi equipo no es tecnológico?" — Perfecto, porque el sistema no necesita que tu equipo sea técnico. Nosotros lo configuramos, lo probamos, y le enseñamos a tu equipo a usarlo en una capacitación de 45 minutos. Si pueden usar Instagram, pueden usar el CRM.\n\n"¿Cuánto tiempo toma ver resultados?" — Nuestros clientes de ${nicho} normalmente ven las primeras citas agendadas automáticamente en las primeras 72 horas después de la activación. No es magia — es que los leads que YA TIENES en tu base de datos están esperando que alguien los contacte.`,
        logicaConversion: 'Neutralización preventiva de objeciones usando datos y lógica financiera.',
        anguloUsado: 'Inversión de objeciones: "el costo de NO actuar"',
        dolorAtacado: 'Miedo al gasto, al cambio y a la curva de aprendizaje',
        justificacionEducativa: 'Anticipar y resolver objeciones antes de que el prospecto las verbalice elimina la fricción mental del cierre. Es la técnica "Neutral Preempts" del guionismo de ventas High-Ticket.'
      }
    );
  }

  if (duracion === 'hasta_3_horas') {
    bloquesBase.splice(6, 0,
      {
        id: 'mc_deep',
        tipo: 'mc_deepdive',
        titulo: `🔬 Deep Dive: Anatomía de ${temaGHL}`,
        texto: `Vamos a ir un poco más profundo para los que de verdad quieren entender cómo funciona esto por debajo del capó — pero sin código, se los prometo.\n\nImaginen que su negocio es un aeropuerto. Los leads son los aviones que llegan. Sin control de tráfico aéreo, tienes aviones dando vueltas sin saber dónde aterrizar. Algunos se van a otro aeropuerto (tu competencia). Otros se estrellan (leads perdidos para siempre).\n\n${temaGHL} en GoHighLevel es tu torre de control. Cada avión que llega recibe automáticamente una pista de aterrizaje (un pipeline stage), un horario (secuencia de seguimiento), y un equipo de tierra (bot de IA o vendedor asignado). Nada se pierde. Nada se duplica. Todo tiene un orden.\n\nLo que cambia el juego para negocios de ${nicho} es que esta torre de control APRENDE. Cada interacción alimenta el sistema: quién abre tus emails, quién responde los SMS, quién agenda cita, quién compra. Con el tiempo, el sistema sabe ANTES que tú cuáles leads van a comprar.`,
        logicaConversion: 'Profundización conceptual que incrementa la percepción de sofisticación del sistema sin abrumar técnicamente.',
        anguloUsado: 'La metáfora del aeropuerto (control de tráfico = CRM)',
        dolorAtacado: 'Desorganización operativa y pérdida de leads por falta de sistema',
        justificacionEducativa: 'Los deep dives justifican el precio high-ticket porque el prospecto entiende la complejidad de lo que se está configurando POR ÉL. A mayor comprensión del "qué tan complejo es hacerlo solo", mayor disposición a pagar.'
      },
      {
        id: 'mc_panel',
        tipo: 'mc_comunidad',
        titulo: '🎙️ Panel de Comunidad: Voces Reales',
        texto: `Quiero leer algo que me escribió Roberto en el grupo privado esta semana. Roberto tiene una clínica dental en Doral y llevaba 8 meses peleando con su sistema de citas. Me dice: "Hermano, activamos el workflow que nos configuraron el lunes, y para el jueves ya teníamos 12 citas agendadas automáticamente de pacientes que estaban en nuestra base de datos desde hace MESES. Mi recepcionista no lo podía creer."\n\nEso es exactamente de lo que estamos hablando. Esos pacientes YA estaban ahí. Solo necesitaban que alguien los contactara de forma inteligente. Y el sistema lo hizo en 3 días sin que nadie de su equipo tuviera que llamar a nadie.\n\nSi ustedes tienen historias así, o preguntas, o resultados que quieran compartir, escríbanlas en el grupo. Las mejores las leo en la próxima masterclass EN VIVO. Eso hace que esta comunidad sea diferente — aquí no solo aprendes, PARTICIPAS.`,
        logicaConversion: 'Prueba social peer-to-peer + incentivo de participación comunitaria.',
        anguloUsado: 'Storytelling de terceros (el éxito de un par genera fe colectiva)',
        dolorAtacado: 'Escepticismo — "suena bien pero no me consta que funcione"',
        justificacionEducativa: 'Las comunidades que integran feedback real de miembros tienen 4x más retención. El espectador pasa de ser consumidor pasivo a contribuidor activo, lo que ancla la lealtad.'
      }
    );
  }

  return bloquesBase;
}

