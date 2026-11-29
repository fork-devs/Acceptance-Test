# language: es
@US10
Característica: Programación de un servicio desde una alerta preventiva

  Escenario: Crear una cita vinculada a una alerta
    Dado que el gestor acordó con el cliente una fecha futura con bahía y técnico disponibles
    Y que la alerta se encuentra en seguimiento
    Cuando el gestor reserva esa fecha para el vehículo asociado
    Entonces el servicio responde con HTTP 201 y devuelve la cita vinculada a la alerta
    Y la alerta queda atendida con el estado ATTENDED

  Escenario: Reintentar una reserva
    Dado que se creó una cita vinculada a una alerta
    Cuando el gestor repite la misma reserva
    Entonces el servicio devuelve el mismo identificador de cita
    Y la reserva conserva una sola notificación de confirmación en cola

  Escenario: Solicitar una reserva que se solapa con otra
    Dado que el horario solicitado ya está reservado para uno de los recursos
    Cuando el gestor intenta reservar el mismo horario desde otra alerta pendiente
    Entonces el servicio devuelve HTTP 409 y la segunda alerta sigue pendiente

  Escenario: Volver a usar los recursos de una cita cancelada
    Dado que una cita de servicio tiene asignados una bahía y un técnico
    Cuando el gestor cancela la cita
    Entonces la bahía y el técnico quedan disponibles para una nueva reserva
