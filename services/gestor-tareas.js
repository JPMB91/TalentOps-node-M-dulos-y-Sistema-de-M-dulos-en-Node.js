const Tarea = require("../models/tarea");
const Almacenamiento = require("../lib/almacenamiento");
const ValidadorTareas = require("../lib/validador-tareas");
const logger = require("../lib/logger");

const validador = new ValidadorTareas();

class GestorTareas {
  constructor() {
    this.almacenamiento = new Almacenamiento("tareas.json");
    this.tareas = new Map();
    this.contadorId = 0;
  }

  async inicializar() {
    const datos = await this.almacenamiento.cargar();
    if (datos.tareas) {
      datos.tareas.forEach((tareaData) => {
        const tarea = new Tarea(
          tareaData.id,
          tareaData.titulo,
          tareaData.descripcion,
          tareaData.prioridad
        );
        if (tareaData.completada) {
          tarea.completar();
        }
        this.tareas.set(tarea.id, tarea);
      });
    }
    logger.log(`📋 Cargadas ${this.tareas.size} tareas`);
  }

  async guardar() {
    const tareasArray = Array.from(this.tareas.values()).map((tarea) =>
      tarea.obtenerInformacion()
    );
    this.almacenamiento.actualizarDatos({ tareas: tareasArray });
    await this.almacenamiento.guardar();
  }

  crearTarea(titulo, descripcion = "", prioridad = "media") {
    validador.validarCreacion({ titulo, descripcion, estado: "pendiente" });
    this.contadorId++;
    const id = this.contadorId.toString();
    const tarea = new Tarea(id, titulo, descripcion, prioridad);
    this.tareas.set(id, tarea);
    logger.log(`✅ Tarea creada: "${titulo}"`);
    return tarea;
  }

  obtenerTarea(id) {
    return this.tareas.get(id);
  }

  obtenerTodasTareas(filtro = {}) {
    let tareas = Array.from(this.tareas.values());

    if (filtro.completada !== undefined) {
      tareas = tareas.filter((t) => t.completada === filtro.completada);
    }

    if (filtro.prioridad) {
      tareas = tareas.filter((t) => t.prioridad === filtro.prioridad);
    }

    return tareas;
  }

  async completarTarea(id) {
    const tarea = this.tareas.get(id);
    if (!tarea) {
      throw new Error(`Tarea con ID ${id} no encontrada`);
    }

    tarea.completar();
    await this.guardar();
    logger.log(`✅ Tarea completada: "${tarea.titulo}"`);
    return tarea;
  }

  async actualizarTarea(id, datos) {
    const tarea = this.tareas.get(id);
    if (!tarea) {
      throw new Error(`Tarea con ID ${id} no encontrada`);
    }

    tarea.actualizar(datos);
    await this.guardar();
    logger.log(`📝 Tarea actualizada: "${tarea.titulo}"`);
    return tarea;
  }

  async eliminarTarea(id) {
    validador.validarEliminar(id);

    const tarea = this.tareas.get(id);
    if (!tarea) {
      throw new Error(`Tarea con ID ${id} no encontrada`);
    }

    this.tareas.delete(id);
    await this.guardar();
    logger.log(`🗑️ Tarea eliminada: "${tarea.titulo}"`);
    return tarea;
  }

  obtenerEstadisticas() {
    const tareas = Array.from(this.tareas.values());
    const total = tareas.length;
    const completadas = tareas.filter((t) => t.completada).length;
    const pendientes = total - completadas;

    const porPrioridad = tareas.reduce((acc, tarea) => {
      acc[tarea.prioridad] = (acc[tarea.prioridad] || 0) + 1;
      return acc;
    }, {});

    

    return {
      total,
      completadas,
      pendientes,
      porPrioridad,
    };
  }
}

module.exports = GestorTareas;
