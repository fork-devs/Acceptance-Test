Feature: US06 - Registro de Codigos DTC y Parametros PID

    Scenario Outline: Como tecnico mecanico deseo registrar los codigos DTC y parametros PID para contar con datos telemetricos del vehiculo.

        Dado que existe una sesion de diagnostico activa con el escaner OBD-II
        Cuando el escaner transmite la trama con codigo "<codigo_dtc>" y parametro "<parametro_pid>"
        Entonces el sistema guarda la lectura en series temporales conservando "<persistencia>".

        Examples:
            | codigo_dtc | parametro_pid | valor_pid  | persistencia                               |
            | P0300      | Engine RPM    | 3450 RPM   | Registro historico con fecha y hora exacta |
            | P0171      | Coolant Temp  | 98 C       | Registro historico con fecha y hora exacta |
