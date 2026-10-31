Feature: US03 - Actualizacion de Tareas y Estado de la Orden

    Scenario Outline: Como gestor o tecnico mecanico deseo actualizar las tareas y estado de la orden para registrar el progreso real de las actividades.

        Dado que la orden de trabajo se encuentra en estado "<estado_actual>"
        Cuando el usuario con rol "<rol_usuario>" registra una tarea completada y solicita cambiar el estado a "<nuevo_estado>"
        Entonces el sistema valida los permisos y emite el "<resultado_transicion>".

        Examples:
            | estado_actual | rol_usuario      | nuevo_estado | resultado_transicion               |
            | Abierta       | Tecnico Asignado | En Progreso  | Transicion permitida y registrada  |
            | En Progreso   | Usuario Externo  | Pausada      | Rechazo por permisos insuficientes |
