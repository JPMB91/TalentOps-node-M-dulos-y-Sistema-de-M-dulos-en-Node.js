class ValidadorTareas {
  validarCreacion(tarea) {
    if (!tarea.titulo || tarea.titulo.trim() === '') {
      throw new Error('El título es requerido');
    }
    if (tarea.titulo.length > 100) {
      throw new Error('El título no puede exceder 100 caracteres');
    }
    if (tarea.descripcion && tarea.descripcion.length > 500) {
      throw new Error('La descripción no puede exceder 500 caracteres');
    }
    if (!['pendiente', 'en-progreso', 'completada'].includes(tarea.estado)) {
      throw new Error('Estado inválido');
    }
    return true;
  }

  validarActualizacion(tarea) {
    if (tarea.id === undefined || tarea.id === null) {
      throw new Error('El ID es requerido');
    }
    return this.validarCreacion(tarea);
  }

  validarEliminar(id) {
    if (!id) {
      throw new Error('El ID es requerido');
    }
    return true;
  }
}

module.exports = ValidadorTareas;