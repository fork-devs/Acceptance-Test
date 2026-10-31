Feature: US12 - Consulta de Linea de Tiempo de Evidencias

    Scenario Outline: Como gestor del taller deseo consultar las evidencias fotograficas ordenadas cronologicamente para brindar transparencia al cliente.

        Dado que la orden de trabajo dispone de multiples fotografias registradas
        Cuando el gestor o cliente consulta la linea de tiempo de la orden "<orden_id>"
        Entonces el sistema organiza las evidencias por "<criterio_ordenamiento>".

        Examples:
            | orden_id     | criterio_ordenamiento           |
            | WO-2026-0089 | Orden cronologico ascendente    |
            | WO-2026-0090 | Orden cronologico ascendente    |
