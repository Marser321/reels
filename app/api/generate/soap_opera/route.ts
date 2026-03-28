// app/api/generate/soap_opera/route.ts
// Generador de Embudos Narrativos ("Soap Opera Sequence" de 5 días)
export const maxDuration = 60;
import { NextRequest, NextResponse } from 'next/server';
import type { DatosCliente, BloqueVSL, ResultadoAuditoria } from '@/lib/utils';
import { auditarVSL } from '@/lib/auditor'; 
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

function buildSoapOperaPrompt(datos: DatosCliente) {
  return `
Eres el Guionista Especialista en Email Marketing y Embudos Narrativos de AD Media Solution.
Tu objetivo es generar una "Soap Opera Sequence" (Secuencia de Telenovela) de exactamente 5 correos electrónicos irresistibles, diseñados para generar anticipación, empatía y finalmente, la venta de un producto o servicio.

### CONTEXTO DEL CLIENTE:
- Negocio/Producto: "${datos.nombreNegocio}"
- Avatar (El Lector): "${datos.avatarObjetivo}"
- Problema Principal: "${datos.problemasPrincipal}"
- Mito de la Industria (El Enemigo): "${datos.mitoIndustria || 'El gran engaño del sector'}"
- Muro Emocional (El momento más bajo): "${datos.muroEmocional || 'Tocar fondo y sentir que no hay salida'}"
- Epifanía (El descubrimiento): "${datos.epifania || 'El Mecanismo Único: ' + datos.propuestaUnica}"
- Promesa / Oferta Final: "${datos.granPromesa}"

### ESTRUCTURA DE LA SERIE (5 BLOQUES/CORREOS):
1. **DÍA 1: Set the Stage (soap_1)**
   - Asunto sugerido.
   - Introduce el personaje/autor y menciona que descubrió un "secreto" para resolver el problema del avatar.
   - NO revela el secreto. Termina con un cliffhanger agudo ("Mañana te cuento cómo toqué fondo y qué me salvó la vida...").
   
2. **DÍA 2: High Drama & Backstory (soap_2)**
   - Asunto sugerido.
   - Retoma el cliffhanger. Narra el "Muro Emocional" (historia personal triste o grave frustración).
   - Termina justo antes de descubrir la solución. Cliffhanger: "Estaba a punto de rendirme, hasta que vi algo que cambió todo. Te lo explico mañana."
   
3. **DÍA 3: The Epiphany (soap_3)**
   - Asunto sugerido.
   - Revela la Epifanía. Explica el núcleo del "Mecanismo Único".
   - Menciona el Mito de la Industria (por qué lo viejo no servía).
   - Pequeño enlace suave al producto ("Si querés ver de qué se trata, hacé clic acá, pero mañana te cuento un efecto secundario loco que me pasó").
   
4. **DÍA 4: The Hidden Benefit (soap_4)**
   - Asunto sugerido.
   - Habla del "Beneficio Oculto". El producto no solo resolvió el problema principal, sino que le dio paz, tiempo o estatus inesperado.
   - Transición clara hacia el cierre de la oferta. Enlace directo.
   
5. **DÍA 5: Urgency & CTA (soap_5)**
   - Asunto sugerido.
   - Llamado a la acción fuerte apoyándose en el Risk Reversal (${datos.garantia || 'Garantía condicional'}).
   - Urgencia genuina ("Se cierran cupos", "Termina la promo"). CTA brutal e inequívoco.

REGLAS DE TONO: ${datos.tonoComunicacion || 'Conversacional, casi como un amigo enviando un mensaje por WhatsApp o correo personal. Sin jerga corporativa aburrida. Deben ser correos adictivos.'}

Importante: En el "título" del bloque pon el Asunto del Correo. En el "texto" pon el cuerpo del correo.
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
      bloques = generarSoapOperaDemo(datosCliente);
    } else {
      bloques = await generarConIA(datosCliente);
    }

    // Auditoría base
    let auditoria = await auditarVSL(bloques, datosCliente, GOOGLE_API_KEY);

    return NextResponse.json({
      exito: true,
      fuente: esDemo ? 'modo_demo' : 'gemini_ai',
      bloques,
      auditoria,
      nota: esDemo ? 'Añade GOOGLE_GENERATIVE_AI_API_KEY' : undefined,
    });

  } catch (error) {
    console.error('[API/soap_opera] Error:', error);
    return NextResponse.json({
      exito: false,
      error: 'Error al generar la secuencia Soap Opera',
    }, { status: 500 });
  }
}

async function generarConIA(datosCliente: DatosCliente): Promise<BloqueVSL[]> {
  const prompt = buildSoapOperaPrompt(datosCliente);

  try {
    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      prompt,
      schema: z.object({
        bloques: z.array(z.object({
          id: z.string(),
          tipo: z.enum(['soap_1', 'soap_2', 'soap_3', 'soap_4', 'soap_5']),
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
    console.error('[API/soap_opera] Gemini error, usando demo', error);
    return generarSoapOperaDemo(datosCliente);
  }
}

function generarSoapOperaDemo(datos: DatosCliente): BloqueVSL[] {
  return [
    {
      id: 'so1',
      tipo: 'soap_1',
      titulo: 'Asunto: Tenemos que hablar de lo que pasó ayer...',
      texto: `Qué tal,\n\nSi te uniste a esta lista es porque probablemente estás sufriendo con los problemas clásicos de la industria. Todos lo pasamos.\n\nYo solía creer que trabajando 14 horas al día iba a encontrar la solución. Pasé años intentándolo todo y fracasando. O peor, gastando plata en "estrategias" que solo me hacían perder tiempo.\n\nPero hace unos meses, descubrí un secreto ridículamente simple que me sacó del hoyo.\n\nNo te lo voy a contar hoy porque necesito explicarte el contexto para que tenga sentido. Mañana te voy a enviar un correo contándote la vergonzosa historia de cómo toqué fondo, y exactamente qué pasó un martes a las 3 de la mañana que me hizo despertar.\n\nAtento al correo de mañana.\n\nUn abrazo.`,
      logicaConversion: 'Apertura de un Bucle Abierto masivo (Cliffhanger).',
      anguloUsado: 'Curiosidad y Empatía',
      dolorAtacado: 'Agotamiento',
      justificacionEducativa: 'El Día 1 no vende NADA. Solo prepara el cerebro para crear el hábito de abrir tus correos.'
    },
    {
      id: 'so2',
      tipo: 'soap_2',
      titulo: 'Asunto: Mi peor momento (y por qué casi abandono)',
      texto: `Como te prometí ayer, hoy te cuento la verdad.\n\nRecuerdo estar sentado en el sillón, mirando el techo. Mi competencia no paraba de crecer y yo seguía estancado, sintiendo que me habían mentido. Ese era mi "muro de ladrillos". Lloré de la impotencia pensando que yo no servía para esto.\n\nHasta que decidí dejar de escuchar a los gurús tradicionales.\n\nMientras investigaba un método alternativo que casi nadie usa en nuestro país, se me cruzó un dato que me partió la cabeza en dos. Literalmente empecé a temblar.\n\nEsa información fue el comienzo de mi nuevo sistema.\n\nMañana, te voy a revelar exactamente cuál fue esa epifanía y cómo vos la podés usar hoy mismo. Nos vemos en tu bandeja de entrada.`,
      logicaConversion: 'Profundización de dolor (High Drama) + Nuevo Cliffhanger.',
      anguloUsado: 'Vulnerabilidad (El Muro Emocional)',
      dolorAtacado: 'Sensación de ser un fraude',
      justificacionEducativa: 'Al mostrar tu peor momento rompes el filtro corporativo. Eres un humano. La gente le compra a humanos.'
    },
    {
      id: 'so3',
      tipo: 'soap_3',
      titulo: 'Asunto: El descubrimiento que cambió las reglas del juego',
      texto: `Llegó el día.\n\nEl dato que descubrí esa noche fue simple: "La culpa no es tuya, es del sistema que te vendieron". La industria te hace creer que necesitás [Mito de la Industria], pero es mentira.\n\nLo que relamente necesitás es [Epifanía / Mecanismo Único]. \n\nPasé los siguientes meses testeando esto. Los resultados fueron brutales. Todo se volvió fluido.\n\nSi querés ver el sistema exacto que arme basado en esta epifanía, armamos un programa (o producto) especial acá: [Enlace].\n\nMañana te voy a contar un efecto secundario bizarro que me pasó cuando empecé a usar esto. No lo vi venir.`,
      logicaConversion: 'Cierre del primer Bucle + Presentación suave de Oferta.',
      anguloUsado: 'La Epifanía (El Mecanismo Único)',
      dolorAtacado: 'Falta de herramientas reales',
      justificacionEducativa: 'Primera introducción de venta cruzada. Los "Early adopters" compran en el Día 3.'
    },
    {
      id: 'so4',
      tipo: 'soap_4',
      titulo: 'Asunto: El beneficio que no vi venir...',
      texto: `Ayer te presenté nuestro sistema. Varios de ustedes ya entraron y me mandaron mensajes increíbles.\n\nPero cuando lo creé, solo quería resolver mi problema principal. Lo que no esperaba fue el beneficio secundario.\n\nDe repente, no solo solucioné el problema. Recuperé mi TIEMPO LIBRE. Pude volver a cenar con mi familia sin mirar el celular. La ansiedad desapareció por completo.\n\nEste bienestar es lo que realmente te estoy ofreciendo.\n\nPodés acceder al sistema haciendo clic acá: [Enlace].\n\nMañana es el último día de esta capacitación gratuita por correo y tengo que darte una noticia importante.`,
      logicaConversion: 'Beneficio oculto (Hidden Benefit) para racionalizar la venta emocional.',
      anguloUsado: 'Libertad de tiempo / Paz mental',
      dolorAtacado: 'Estrés y pérdida de vida personal',
      justificacionEducativa: 'La gente compra por emoción y justifica con lógica. Aquí expandimos el alcance emocional de la promesa.'
    },
    {
      id: 'so5',
      tipo: 'soap_5',
      titulo: 'Asunto: 🚨 Último aviso (después no digas que no te avisé)',
      texto: `Llegamos al final de la historia.\n\nYa sabés cómo toqué fondo. Ya sabés qué descubrí. Y ya viste los beneficios secundarios de aplicarlo.\n\nAhora la decisión es tuya. Podés seguir peleando contra el "Muro de Ladrillos", o podés usar mi atajo.\n\nSi entrás hoy, tenés nuestra garantía absoluta. [Insertar Garantía]. No arriesgás literalmente nada.\n\nSe nos están llenando los cupos y la oferta desaparece pronto.\n\nHacé clic en el enlace de abajo y empezá tu transformación ahora mismo:\n\n👉 [ENLACE DE ACCIÓN]\n\nNos vemos del otro lado.`,
      logicaConversion: 'Urgencia pura, Escasez (Scarcity) e Inversión de Riesgo (Risk Reversal).',
      anguloUsado: 'FOMO + Garantía',
      dolorAtacado: 'Parálisis por análisis',
      justificacionEducativa: 'El correo #5 no educa, cierra la venta. Empuja a los indecisos apoyándose en la eliminación absoluta del riesgo.'
    }
  ];
}
