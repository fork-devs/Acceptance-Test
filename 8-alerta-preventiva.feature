# language: es
@US08
Característica: Generación de alertas preventivas

  Escenario: Generar una alerta a partir de un código de diagnóstico
    Dado que existe un vehículo registrado en el taller
    Cuando el procesador consume desde Kafka un evento OBD-II con el código P0300 para ese vehículo
    Entonces el taller puede consultar una alerta preventiva de código P0300

  Escenario: Recibir nuevamente el mismo evento de diagnóstico
    Dado que un evento OBD-II ya generó una alerta preventiva para el vehículo
    Cuando se reenvía el mismo evento con el mismo identificador
    Entonces el historial de la alerta mantiene una única ocurrencia de ese evento

  Esquema del escenario: Generar alertas por desgaste y temperatura de transmisión
    Dado que el vehículo está registrado y tiene una lectura de "<parametro>" justo por debajo de "<valor_medido>"
    Cuando el parámetro "<parametro>" alcanza "<valor_medido>" a través de Ingesta
    Entonces el sistema genera una alerta preventiva de tipo "<tipo_alerta>"
    Y la lectura inferior al umbral no figura en esa alerta

    Ejemplos:
      | parametro               | valor_medido | tipo_alerta                       |
      | Nivel Desgaste Frenos   | 88 %         | Alerta Amarilla de Desgaste        |
      | Temperatura Transmisión | 115 °C       | Alerta Roja de Sobrecalentamiento  |
