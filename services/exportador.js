const fs = require("fs").promises;
const path = require("path");
const Almacenamiento = require("../lib/almacenamiento");
const os = require("os");
const logger = require("../lib/logger");

class Exportador {
  constructor(almacenamiento = new Almacenamiento("tareas.json")) {
    this.almacenamiento = almacenamiento;
  }

  obtenerRutaEscritorio(nombreArchivo) {
    const homeDir = os.homedir();
    return path.join(homeDir, "Desktop", nombreArchivo);
  }

  async obtenerTareas() {
    await this.almacenamiento.cargar();
    const datos = this.almacenamiento.obtenerDatos();
    return datos && Array.isArray(datos.tareas) ? datos.tareas : [];
  }

  _escape(valor) {
    if (valor === null || valor === undefined) return "";
    const str = String(valor);
    if (
      str.includes('"') ||
      str.includes(",") ||
      str.includes("\n") ||
      str.includes("\r")
    ) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  async exportarCSV(tareas) {
    if (!tareas) {
      tareas = await this.obtenerTareas();
    }

    if (!Array.isArray(tareas)) {
      throw new Error("Se esperaba un arreglo de tareas");
    }

    if (tareas.length === 0) return "";

    // campos
    const campos = [
      "id",
      "titulo",
      "descripcion",
      "prioridad",
      "completada",
      "fechaCreacion",
      "fechaCompletada",
    ];

    const headers = campos;

    const rows = [];
    rows.push(headers.join(","));

    for (const tarea of tareas) {
      const values = headers.map((h) => this._escape(tarea[h]));
      rows.push(values.join(","));
    }

    return rows.join("\n");
  }

  async exportarACSVArchivo(nombreArchivo = "tareas.csv", tareas) {
    const csv = await this.exportarCSV(tareas);

    const rutaDestino = path.isAbsolute(nombreArchivo)
      ? nombreArchivo
      : this.obtenerRutaEscritorio(nombreArchivo);

    await fs.mkdir(path.dirname(rutaDestino), { recursive: true });
    await fs.writeFile(rutaDestino, csv, "utf8");

    logger.log(`Archivo exportado a ${rutaDestino}`);
    return rutaDestino;
  }

  async exportarJSON(tareas) {
    if (!tareas) {
      tareas = await this.obtenerTareas();
    }

    if (tareas.length < 1) {
      throw new Error("no hay tareas que exportar");
    }
    return JSON.stringify({ tareas }, null, 2);
  }

  async exportarAJSONArchivo(nombreArchivo = "tareas.json", tareas) {
    const json = await this.exportarJSON(tareas);

    const rutaDestino = path.isAbsolute(nombreArchivo)
      ? nombreArchivo
      : this.obtenerRutaEscritorio(nombreArchivo);

    await fs.mkdir(path.dirname(rutaDestino), { recursive: true });
    await fs.writeFile(rutaDestino, json, "utf8");
    logger.log(`Archivo exportado a ${rutaDestino}`);
    return rutaDestino;
  }
}
const exportador = new Exportador();

module.exports = exportador;
