const API = {
  async fetchJSON(url, options) {
    if (window.mesActual && url.includes('/planos/') && !url.includes('mes=')) {
      const sep = url.includes('?') ? '&' : '?';
      url += `${sep}mes=${encodeURIComponent(window.mesActual)}`;
    }
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      ...options,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      const detalles = Array.isArray(err.detalles) && err.detalles.length ? ': ' + err.detalles.join(', ') : '';
      const error = new Error((err.error || 'Error ' + res.status) + detalles);
      error.code = err.code;
      error.status = res.status;
      error.detalles = err.detalles;
      throw error;
    }
    return res.json();
  },

  getHealth() { return this.fetchJSON(Utils.API_BASE + '/health'); },
  getHojas() { return this.fetchJSON(Utils.API_BASE + '/hojas'); },

  getColumnas(tipo, hoja) { return this.fetchJSON(`${Utils.API_BASE}/planos/${tipo}/${hoja}/columnas`); },
  getRegistros(tipo, hoja) { return this.fetchJSON(`${Utils.API_BASE}/planos/${tipo}/${hoja}`); },
  getDashboardResumen(mes) {
    const query = mes ? `?mes=${encodeURIComponent(mes)}` : '';
    return this.fetchJSON(`${Utils.API_BASE}/planos/dashboard/resumen${query}`);
  },
  getNextNumero(tipo, hoja) { return this.fetchJSON(`${Utils.API_BASE}/planos/${tipo}/${hoja}/next-numero`); },
  getRegistro(tipo, hoja, fila) { return this.fetchJSON(`${Utils.API_BASE}/planos/${tipo}/${hoja}/${fila}`); },

  guardarRegistro(tipo, hoja, data) {
    return this.fetchJSON(`${Utils.API_BASE}/planos/${tipo}/${hoja}`, { method: 'POST', body: JSON.stringify(data) });
  },

  guardarBatch(tipo, hoja, datosPaciente, items) {
    return this.fetchJSON(`${Utils.API_BASE}/planos/${tipo}/${hoja}/guardar-batch`, {
      method: 'POST',
      body: JSON.stringify({ datosPaciente, items }),
    });
  },

  exportarExcel(tipo, hoja) {
    return new Promise((resolve, reject) => {
      const mes = window.mesActual ? `?mes=${encodeURIComponent(window.mesActual)}` : '';
      fetch(`${Utils.API_BASE}/planos/${tipo}/${hoja}/exportar-excel${mes}`)
        .then(res => {
          if (!res.ok) return res.json().catch(() => ({ error: res.statusText })).then(e => { throw new Error(e.error || 'Error ' + res.status); });
          return res.blob();
        })
        .then(blob => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${hoja}_${new Date().toISOString().slice(0, 10)}.xlsx`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          resolve({ exito: true });
        })
        .catch(reject);
    });
  },

  sincronizarDesdeGoogle(tipo, hoja) {
    return this.fetchJSON(`${Utils.API_BASE}/planos/sync/pull`, {
      method: 'POST',
      body: JSON.stringify({ tipo, hoja }),
    });
  },

  actualizarRegistro(tipo, hoja, fila, data) {
    return this.fetchJSON(`${Utils.API_BASE}/planos/${tipo}/${hoja}/${fila}`, { method: 'PUT', body: JSON.stringify(data) });
  },

  eliminarRegistro(tipo, hoja, fila) {
    return this.fetchJSON(`${Utils.API_BASE}/planos/${tipo}/${hoja}/${fila}`, { method: 'DELETE' });
  },

  buscarCatalogo(nombre, query, limite) {
    return this.fetchJSON(`${Utils.API_BASE}/catalogos/${nombre}?q=${encodeURIComponent(query)}&limite=${limite || 5}`);
  },

  getCatalogoCompleto(nombre) {
    return this.fetchJSON(`${Utils.API_BASE}/catalogos/${nombre}/completo`);
  },

  actualizarCatalogos() {
    return this.fetchJSON(`${Utils.API_BASE}/catalogos/actualizar`, { method: 'POST' });
  },

  buscarPacientes(query) {
    return this.fetchJSON(`${Utils.API_BASE}/planos/buscar-pacientes?q=${encodeURIComponent(query)}`);
  },

  checkSyncStatus() {
    return this.fetchJSON(`${Utils.API_BASE}/planos/sync/status`);
  },

  forceSync() {
    return this.fetchJSON(`${Utils.API_BASE}/planos/sync/push`, { method: 'POST' });
  },

  getMeses() {
    return this.fetchJSON(`${Utils.API_BASE}/planos/meses`);
  },

  getMesesPendientes() {
    return this.fetchJSON(`${Utils.API_BASE}/planos/meses/pendientes`);
  },

  getDiagnostico() {
    return this.fetchJSON(`${Utils.API_BASE}/planos/meses/diagnostico`);
  },

  getMesActual() {
    return this.fetchJSON(`${Utils.API_BASE}/planos/mes/actual`);
  },

  crearMes(anio, mes) {
    return this.fetchJSON(`${Utils.API_BASE}/planos/meses/crear`, {
      method: 'POST',
      body: JSON.stringify({ anio, mes }),
    });
  },

  listarArchivosMes(codigo) {
    return this.fetchJSON(`${Utils.API_BASE}/planos/meses/${encodeURIComponent(codigo)}/archivos`);
  },

  enlazarArchivoMes(codigo, datos) {
    return this.fetchJSON(`${Utils.API_BASE}/planos/meses/${encodeURIComponent(codigo)}/archivos`, {
      method: 'POST', body: JSON.stringify(datos),
    });
  },

  redescubrirMeses() {
    return this.fetchJSON(`${Utils.API_BASE}/planos/meses/redescubrir`, { method: 'POST' });
  },
};
