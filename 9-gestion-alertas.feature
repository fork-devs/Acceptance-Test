# language: es
@US09
Característica: Gestión de alertas preventivas

  Escenario: Aislar las alertas entre talleres
    Dado que una alerta pertenece a un taller distinto del taller autenticado
    Cuando el gestor consulta su bandeja o intenta modificar esa alerta
    Entonces la bandeja no incluye la alerta y el intento de modificación responde con HTTP 404

  Escenario: Registrar el seguimiento de una alerta tras contactar al cliente
    Dado que el gestor tiene una alerta pendiente en su bandeja de monitoreo
    Cuando registra que la alerta está en revisión
    Entonces el servicio registra el estado IN_REVIEW, la fecha y el responsable

  Escenario: Registrar el descarte de una falsa alarma
    Dado que el gestor identificó una alerta como falsa alarma
    Cuando registra el descarte con un motivo
    Entonces el servicio registra el estado DISMISSED y el motivo en el historial

  Escenario: Solicitar el motivo de descarte
    Dado que el gestor tiene una alerta activa
    Cuando intenta descartarla sin indicar un motivo
    Entonces el servicio responde con HTTP 422
