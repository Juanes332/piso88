import type { Repeticion } from '@/agenda/dominio';
import { aDia, aFecha, type Dia, hoy, mayuscula, sumar } from '@/compartido/fechas';
import { type Categoria, leerMonto } from '@/finanzas/dominio';

/** Lo que se entendió de una frase escrita a mano. */
export type Captura =
  | { tipo: 'nota'; texto: string }
  | { tipo: 'lectura'; paginas: number }
  | { tipo: 'gasto'; monto: number; concepto: string; categoria: Categoria }
  | { tipo: 'cancion'; titulo: string; artista: string }
  | { tipo: 'practica'; minutos: number; instrumento: string }
  | {
      tipo: 'evento' | 'tarea';
      texto: string;
      dia: Dia;
      conFecha: boolean;
      hora: string;
      prioridad: number;
      etiquetas: string[];
      repite: Repeticion;
    };
export type CapturaDeAgenda = Extract<Captura, { dia: Dia }>;
export const esDeAgenda = (c: Captura): c is CapturaDeAgenda => c.tipo === 'evento' || c.tipo === 'tarea';

const pistas: readonly [RegExp, Categoria][] = [
  [/almuerz|cena|comida|merca|caf[eé]|desayun|restaur|pan\b/, 'Comida'],
  [/taxi|bus|metro|gasolin|uber|pasaje/, 'Transporte'],
  [/luz|agua|internet|arriendo|alquiler|gas\b/, 'Casa'],
  [/farmac|m[eé]dic|gimnas|dentista/, 'Salud'],
  [/cine|concierto|libro|juego|fiesta/, 'Ocio'],
];
const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const semana = ['domingos?', 'lunes', 'martes', 'mi[eé]rcoles', 'jueves', 'viernes', 's[aá]bados?'];
const DIA_SEMANA = 'lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?';

export function entender(frase: string, base: Dia = hoy()): Captura | null {
  if (!frase.trim()) return null;
  return entenderAnotacion(frase) ?? entenderAgenda(frase, base);
}

function entenderAnotacion(frase: string): Captura | null {
  const nota = frase.match(/^\s*(?:nota|idea)\s*:?\s+(.+)/i);
  if (nota) return { tipo: 'nota', texto: mayuscula(nota[1]!.trim()) };
  const lectura = frase.match(/le[ií]\s+(\d+)\s*(?:p[aá]g|hojas)/i);
  if (lectura) return { tipo: 'lectura', paginas: Number(lectura[1]) };
  const gasto =
    frase.match(/(?:gast[eéo]|pagu[eé]|compr[eé])[^\d]*?\$?\s*(\d[\d.,]*(?:\s*mil(?=\s|$))?)/i) ??
    frase.match(/^\s*\$\s*(\d[\d.,]*(?:\s*mil(?=\s|$))?)/);
  if (gasto && leerMonto(gasto[1]!) > 0) {
    const resto = frase
      .replace(gasto[1]!, ' ')
      .replace(/gast[eéo]|pagu[eé]|\$/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^(en|de|por|el|la)\s+/i, '')
      .replace(/\s+(en|por)$/i, '');
    const categoria = pistas.find(([p]) => p.test(resto.toLowerCase()))?.[1] ?? 'Otros';
    return { tipo: 'gasto', monto: leerMonto(gasto[1]!), concepto: mayuscula(resto || categoria), categoria };
  }
  const cancion = frase.match(/^\s*escuch[eé]\s+(.+)/i);
  if (cancion) {
    const partes = cancion[1]!.split(/\s+de\s+/i);
    const artista = partes.length > 1 ? partes.pop()! : '';
    return {
      tipo: 'cancion',
      titulo: mayuscula(partes.join(' de ').trim()),
      artista: mayuscula(artista.trim()),
    };
  }
  const practica = frase.match(/^\s*practiqu[eé]\s+(\d+)\s*(?:min\w*)?\s*(?:de\s+)?(.*)/i);
  if (practica)
    return {
      tipo: 'practica',
      minutos: Number(practica[1]),
      instrumento: mayuscula(practica[2]!.trim()) || 'Música',
    };
  return null;
}

function entenderAgenda(frase: string, base: Dia): CapturaDeAgenda {
  let s = ` ${frase.trim()} `;
  /** Saca de la frase lo que ya se entendió. */
  const sacar = (r: RegExp) => {
    const m = s.match(r);
    if (m) s = s.replace(m[0], ' ');
    return m;
  };
  const etiquetas: string[] = [];
  s = s.replace(/\s#([\p{L}\d_-]+)/gu, (_, x: string) => (etiquetas.push(x), ' '));

  const pr = sacar(/\s!(alta|media|baja)(?=\s)/i);
  const prioridad = pr
    ? { alta: 3, media: 2, baja: 1 }[pr[1]!.toLowerCase() as 'alta' | 'media' | 'baja']
    : sacar(/\surgente(?=\s)/i)
      ? 3
      : 0;

  let repite: Repeticion = '';
  if (sacar(/\s(?:cada d[ií]a|todos los d[ií]as)(?=\s)/i)) repite = 'dia';
  else if (sacar(/\scada semana(?=\s)/i)) repite = 'sem';
  else if (sacar(/\scada mes(?=\s)/i)) repite = 'mes';
  else if (sacar(/\scada a[ñn]o(?=\s)/i)) repite = 'ano';
  else if (sacar(new RegExp(`\\s(?:cada|todos los)(?=\\s(?:${DIA_SEMANA})\\s)`, 'i'))) repite = 'sem';

  const parte = sacar(/\s(?:de|por|en) la (ma[ñn]ana|tarde|noche)(?=\s)/i)?.[1]?.toLowerCase() ?? '';
  let hora = '';
  const reloj =
    sacar(/\s(?:a las?\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)(?=\s)/i) ??
    sacar(/\s(?:a las?\s+)?(\d{1,2}):(\d{2})(?=\s)/i) ??
    sacar(/\sa las?\s+(\d{1,2})(?=\s)/i);
  if (reloj) {
    let h = Number(reloj[1]);
    const turno = reloj[3]?.[0]?.toLowerCase();
    if (turno === 'p' && h < 12) h += 12;
    else if (turno === 'a' && h === 12) h = 0;
    // Sin am ni pm, «a las 3» es de la tarde.
    else if (!turno && h < 12 && (/tarde|noche/.test(parte) || (!parte && h > 0 && h < 7))) h += 12;
    if (h < 24) hora = `${String(h).padStart(2, '0')}:${reloj[2] ?? '00'}`;
  }

  const fecha = sacarFecha(sacar, base);
  const texto =
    mayuscula(
      s
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\s+(el|a|para|de)$/i, ''),
    ) || mayuscula(frase.trim());
  const esCumple = /cumplea/i.test(texto);
  if (esCumple && !repite) repite = 'ano';
  return {
    tipo: hora || /cumplea|cita|reuni|dentista|boda|vuelo/i.test(texto) ? 'evento' : 'tarea',
    texto,
    dia: fecha ?? base,
    conFecha: fecha !== null || repite !== '',
    hora,
    prioridad,
    etiquetas,
    repite,
  };
}

function sacarFecha(sacar: (r: RegExp) => RegExpMatchArray | null, base: Dia): Dia | null {
  const año = Number(base.slice(0, 4));
  /** Una fecha ya pasada es del año que viene. */
  const futura = (mes: number, dia: number) => {
    const d = aDia(new Date(año, mes, dia, 12));
    return d < base ? aDia(new Date(año + 1, mes, dia, 12)) : d;
  };
  let m = sacar(new RegExp(`\\s(?:el\\s+)?(\\d{1,2})\\s+(?:de\\s+)?(${meses.join('|')})[a-z]*(?=\\s)`, 'i'));
  if (m) return futura(meses.indexOf(m[2]!.toLowerCase()), Number(m[1]));
  m = sacar(/\s(?:el\s+)?(\d{1,2})\/(\d{1,2})(?=\s)/);
  if (m) return futura(Number(m[2]) - 1, Number(m[1]));
  if (sacar(/\spasado ma[ñn]ana(?=\s)/i)) return sumar(base, 2);
  if (sacar(/\sma[ñn]ana(?=\s)/i)) return sumar(base, 1);
  if (sacar(/\shoy(?=\s)/i)) return base;
  m = sacar(/\sen (\d+) d[ií]as(?=\s)/i);
  if (m) return sumar(base, Number(m[1]));
  for (const [i, nombre] of semana.entries())
    if (sacar(new RegExp(`\\s(?:el\\s+|este\\s+)?(?:${nombre})(?=\\s)`, 'i')))
      return sumar(base, (i - aFecha(base).getDay() + 7) % 7 || 7);
  return null;
}
