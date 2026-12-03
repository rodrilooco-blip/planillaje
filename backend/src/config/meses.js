const NOMBRES_MESES = [
  'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
  'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE',
];

function ahora() {
  // La carpeta mensual sigue el calendario operativo del hospital en Ecuador,
  // aunque el servidor est� configurado en UTC u otra zona horaria.
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Guayaquil',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(new Date());
  const anio = Number(partes.find(p => p.type === 'year')?.value);
  const mes = Number(partes.find(p => p.type === 'month')?.value);
  return { anio, mes };
}

function siguiente(anio, mes) {
  const m = parseInt(mes, 10);
  const a = parseInt(anio, 10);
  if (m >= 12) return { anio: a + 1, mes: 1 };
  return { anio: a, mes: m + 1 };
}

function generarCodigo(anio, mes) {
  return anio + '_' + String(mes).padStart(2, '0');
}

function generarNombre(anio, mes) {
  return anio + '_' + NOMBRES_MESES[(mes || 1) - 1];
}

function generarNombreCarpeta(anio, mes) {
  return String(anio).slice(-2) + '_' + NOMBRES_MESES[(mes || 1) - 1];
}

function generarNombreArchivo(tipo, anio, mes) {
  const nomMes = NOMBRES_MESES[(mes || 1) - 1];
  const t = tipo === 'hospitalizacion' ? 'HOSPITALIZACION' : 'EMERGENCIA';
  return t + '_' + nomMes + '_' + anio;
}

function buscarNombreCarpetaVariaciones(anio, mes) {
  const nomMes = NOMBRES_MESES[(mes || 1) - 1];
  return [
    String(anio).slice(-2) + '_' + nomMes,     // 26_JULIO
    anio + '_' + nomMes,                       // 2026_JULIO
  ];
}

function buscarNombreArchivoVariaciones(tipo, anio, mes) {
  const nomMes = NOMBRES_MESES[(mes || 1) - 1];
  const t = tipo === 'hospitalizacion' ? 'HOSPITALIZACION' : 'EMERGENCIA';
  return [
    t + '_' + nomMes + '_' + anio,                    // HOSPITALIZACION_JULIO_2026
    t + '_' + nomMes + '_' + String(anio).slice(-2),  // HOSPITALIZACION_JULIO_26
    'PLANO_' + t + '_' + nomMes,                      // PLANO_HOSPITALIZACION_AGOSTO
    'PLANO_' + t,                                     // PLANO_HOSPITALIZACION
    nomMes + ' ' + anio + ' ' + t,                    // JULIO 2026 HOSPITALIZACION
    nomMes + '_' + t,                                 // JULIO_HOSPITALIZACION
  ];
}

function obtenerNombresTabs(tipo) {
  if (tipo === 'hospitalizacion') return ['IESS-G-HOS', 'IESS-C-HOS', 'SPPAT-HOS', 'ISSPOL-HOS', 'ISSFA-HOS'];
  return ['IESS-G-EMERG', 'IESS-C-EMERG', 'SPPAT-EMERG', 'ISSPOL-EMERG', 'ISSFA-EMERG'];
}

function nombresMeses() { return NOMBRES_MESES; }

module.exports = {
  ahora,
  siguiente,
  generarCodigo,
  generarNombre,
  generarNombreCarpeta,
  generarNombreArchivo,
  buscarNombreCarpetaVariaciones,
  buscarNombreArchivoVariaciones,
  obtenerNombresTabs,
  nombresMeses,
};

