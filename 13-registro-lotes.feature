Feature: US13 - Registro de Lotes de Repuestos e Inventario

    Scenario Outline: Como gestor del taller deseo registrar el ingreso de repuestos con su costo y lote para controlar el inventario.

        Dado que el gestor se encuentra en el modulo de gestion de almacenes
        Cuando ingresa el repuesto "<repuesto>" con cantidad "<cantidad>" y costo unitario "<costo_unitario>"
        Entonces el sistema genera un nuevo lote en inventario y emite "<resultado_stock>".

        Examples:
            | repuesto            | cantidad | costo_unitario | resultado_stock                 |
            | Filtro de Aceite    | 50       | 25.00          | Lote creado y stock actualizado |
            | Pastillas de Freno  | 30       | 85.00          | Lote creado y stock actualizado |
