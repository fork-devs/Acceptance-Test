Feature: US02 - Creacion de Orden de Trabajo

    Scenario Outline: Como gestor del taller deseo crear una orden de trabajo digital para formalizar el ingreso del vehiculo y registrar el motivo de atencion.

        Dado que el gestor se encuentra en el modulo de recepcion de vehiculos
        Cuando completa el motivo de ingreso "<motivo>" y fecha de recepcion para un cliente y vehiculo validos
        Entonces el sistema genera una orden con identificador unico en estado "<estado_inicial>".

        Examples:
            | motivo                          | fecha_recepcion | estado_inicial |
            | Mantenimiento preventivo 10k km | 2026-10-15      | Abierta        |
            | Diagnostico por cascabeleo motor| 2026-10-16      | Abierta        |
