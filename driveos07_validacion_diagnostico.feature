Feature: US07 - Consulta de Lecturas y Validacion del Diagnostico

    Scenario Outline: Como tecnico mecanico deseo revisar las lecturas telemetricas y registrar mi diagnostico final para sustentar el plan de reparacion.

        Dado que la orden de trabajo contiene lecturas telemetricas registradas
        Cuando el tecnico revisa los codigos DTC y confirma el dictamen "<dictamen>"
        Entonces el sistema actualiza el diagnostico a estado "<estado_diagnostico>".

        Examples:
            | dictamen                                           | estado_diagnostico |
            | Falla en bobina de ignicion cilindro 3             | Confirmado         |
            | Dictamen en blanco sin justificacion               | Rechazado          |
