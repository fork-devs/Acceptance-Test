Feature: US01 - Registro de Cliente y Vehiculo

    Scenario Outline: Como gestor del taller deseo registrar los datos del cliente y del vehiculo para abrir su historial operativo en el taller.

        Dado que el gestor del taller se encuentra en la seccion de registro de vehiculos
        Cuando ingresa los datos obligatorios del cliente y la placa del vehiculo "<placa>"
        Entonces el sistema verifica si la placa existe y genera el "<resultado>" correspondiente.

        Examples:
            | placa     | estado_placa | resultado                                       |
            | ABC-123   | nueva        | Registro exitoso del cliente y vehiculo         |
            | XYZ-789   | existente    | Alerta de coincidencia y seleccion de registro  |
