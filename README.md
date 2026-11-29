# DriveOS Workshop acceptance scenarios

The Spanish Gherkin files describe acceptance criteria by user story. For the Sprint 4 preventive maintenance review, use these files:

| Story | Feature | Executable integration evidence |
| --- | --- | --- |
| US08 | [Preventive alerts](8-alerta-preventiva.feature) | Kafka publishes an OBD-II event. Kong returns a MongoDB alert with a single occurrence after the event is replayed. |
| US09 | [Alert management](9-gestion-alertas.feature) | Kong checks tenant isolation. The IoT processor records status, actor, timestamp and dismissal reason. |
| US10 | [Service booking](10-programar-servicio.feature) | Requests through Kong reserve Fleet resources in PostgreSQL, exercise replay and overlap handling, and release resources on cancellation. |

The three features use the Spanish Gherkin dialect. The isolated HTTP integration checks exercise the corresponding service behavior independently of these feature files. There are no Cucumber step definitions in this repository.

The @pendiente_validacion scenario retains the original brake wear and transmission temperature examples. The verified telemetry path uses OBD-II diagnostic codes. Engine coolant temperature is a separate measurement.
