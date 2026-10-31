Feature: US05 - Vinculacion de Escaner OBD-II

    Scenario Outline: Como tecnico mecanico deseo vincular un escaner OBD-II compatible con el vehiculo atendido para iniciar una sesion de diagnostico.

        Dado que el tecnico se encuentra en la bahia de servicio con la orden activa
        Cuando solicita emparejar el escaner con direccion MAC "<mac_address>"
        Entonces el sistema valida la conexion y emite la respuesta "<resultado_vinculacion>".

        Examples:
            | mac_address       | protocolo  | resultado_vinculacion                         |
            | 00:1D:A5:68:98:8B | ISO 15765  | Vinculacion exitosa y sesion iniciada         |
            | MAC_INVALIDA_XX   | Desconocido| Rechazo de conexion por formato incompatible  |
