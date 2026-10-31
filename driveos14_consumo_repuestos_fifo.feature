Feature: US14 - Consumo de Repuestos Mediante Metodo FIFO

    Scenario Outline: Como gestor del taller deseo asignar repuestos a una orden consumiendo los lotes mas antiguos para costear con precision el servicio.

        Dado que existen multiples lotes registrados para el repuesto solicitado
        Cuando se consumen "<cantidad_requerida>" unidades para una orden de trabajo
        Entonces el sistema despacha primero las existencias de "<lote_prioritario>".

        Examples:
            | cantidad_requerida | lote_prioritario | criterio_costeo               |
            | 2                  | Lote Mas Antiguo | Costeo real bajo metodo FIFO  |
            | 4                  | Lote Mas Antiguo | Costeo real bajo metodo FIFO  |
