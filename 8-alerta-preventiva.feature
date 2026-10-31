Feature: US08 - Generacion de Alertas Preventivas

    Scenario Outline: Como gestor del taller deseo que el sistema genere alertas preventivas cuando los parametros se acerquen al limite operativo.

        Dado que el vehiculo cuenta con lecturas telemetricas de desgaste acumulado
        Cuando el parametro "<parametro>" alcanza el valor "<valor_medido>" superando el umbral de seguridad
        Entonces el sistema genera una alerta preventiva de tipo "<tipo_alerta>".

        Examples:
            | parametro              | valor_medido | tipo_alerta                       |
            | Nivel Desgaste Frenos  | 88%          | Alerta Amarilla de Desgaste       |
            | Temperatura Transmision| 115 C        | Alerta Roja de Sobrecalentamiento |
