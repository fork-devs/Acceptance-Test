Feature: US10 - Programacion de Servicio desde Alerta Preventiva

    Scenario Outline: Como gestor del taller deseo convertir una alerta preventiva en una cita o cita programada para fidelizar al cliente y anticipar fallas.

        Dado que una alerta preventiva se encuentra en estado En Seguimiento
        Cuando el gestor acuerda con el cliente y agenda el servicio para la fecha "<fecha_cita>"
        Entonces el sistema crea la cita vinculada a la alerta y cambia su estado a "<estado_alerta>".

        Examples:
            | fecha_cita | taller_bahia | estado_alerta            |
            | 2026-11-02 | Bahia 2      | Atendida con Cita Creada |
            | 2026-11-05 | Bahia 1      | Atendida con Cita Creada |
