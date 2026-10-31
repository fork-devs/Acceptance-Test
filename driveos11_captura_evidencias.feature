Feature: US11 - Captura de Evidencia Fotografica

    Scenario Outline: Como tecnico mecanico deseo tomar fotografias desde la aplicacion movil o web para sustentar visualmente el estado del vehiculo.

        Dado que la orden de trabajo se encuentra en ejecucion en la bahia de servicio
        Cuando el tecnico captura una fotografia con categoria "<categoria_foto>" y comentario "<comentario>"
        Entonces el sistema almacena la imagen en el repositorio de objetos y muestra el "<resultado_carga>".

        Examples:
            | categoria_foto | comentario                        | resultado_carga                |
            | Recepcion      | Rayon en puerta lateral derecha   | Foto almacenada con timestamp  |
            | Repuesto       | Estado de pastillas desgastadas   | Foto almacenada con timestamp  |
