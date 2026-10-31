Feature: US04 - Cierre Tecnico de Orden de Trabajo

    Scenario Outline: Como tecnico mecanico deseo finalizar mi intervencion en una orden para dejar registrado el diagnostico confirmado y el trabajo realizado.

        Dado que la orden de trabajo se encuentra en estado En Progreso
        Y el diagnostico se encuentra "<estado_diagnostico>" con tareas "<estado_tareas>"
        Cuando el tecnico confirma la finalizacion del servicio
        Entonces el sistema aplica el "<resultado_cierre>" y bloquea modificaciones operativas no autorizadas.

        Examples:
            | estado_diagnostico | estado_tareas | resultado_cierre                               |
            | Confirmado         | Completadas   | Cierre tecnico exitoso en TECHNICALLY_CLOSED   |
            | Pendiente          | Incompletas   | Bloqueo de cierre por diagnostico incompleto   |
