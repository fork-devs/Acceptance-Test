Feature: US09 - Gestion de Alertas Preventivas

    Scenario Outline: Como gestor del taller deseo revisar y actualizar el estado de las alertas preventivas para dar seguimiento a las necesidades de los clientes.

        Dado que el gestor se encuentra en la bandeja de monitoreo de alertas
        Cuando selecciona la alerta preventiva y aplica la accion "<accion_gestion>"
        Entonces el sistema actualiza la alerta al estado "<estado_resultante>".

        Examples:
            | accion_gestion      | estado_resultante |
            | Contactar cliente   | En Seguimiento    |
            | Descartar por falso | Cerrada           |
