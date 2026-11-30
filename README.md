# DriveOS Workshop acceptance scenarios

The Spanish Gherkin files describe acceptance criteria by user story. For the Sprint 4 preventive maintenance review, use these files:

| Story | Feature | Executable integration evidence |
| --- | --- | --- |
| US08 | [Preventive alerts](8-alerta-preventiva.feature) | Kafka publishes an OBD-II event. Kong returns a MongoDB alert with a single occurrence after replay. Sensor readings pass through the Ingestion HTTP route and are filtered by vehicle, severity and time. |
| US09 | [Alert management](9-gestion-alertas.feature) | Kong checks tenant isolation. The IoT processor records status, actor, timestamp and dismissal reason. |
| US10 | [Service booking](10-programar-servicio.feature) | Requests through Kong reserve Fleet resources in PostgreSQL, exercise replay and overlap handling, and release resources on cancellation. |

## Run the preventive maintenance features

Use Node.js 24 and run npm ci. Run npm run test:dry to check the Gherkin step bindings without starting services.

For npm test, start a fresh isolated Compose stack with Kong, IoT Ingestion, IoT Processor, Fleet, Kafka and PostgreSQL. Use Ingestion and Processor versions that support the two optional preventive sensor fields. Point DRIVEOS_TEST_GATEWAY at the loopback URL of Kong. The default is http://127.0.0.1:49801/. Set DRIVEOS_TEST_COMPOSE to a JSON array like ["docker","compose","-p","driveos-test"] when a different Compose context or project is needed. The Kafka service must be named kafka and the PostgreSQL service postgres. The runner uses the topic telemetry.raw and requires a PostgreSQL test role that can read appointment_email_outbox. The database user and name default to phase_owner and fleet. Set DRIVEOS_TEST_DB_USER and DRIVEOS_TEST_DB_NAME to override them.

Seed one workshop with a branch, two customer vehicles, bay number 1, and one technician assigned to the branch. Set DRIVEOS_TEST_FIXTURE to the path to a local JSON file. Its tenant, branch, vehicle, vehicle2, tech, and actor fields are UUIDs. The token field is a test JWT for the seeded workshop with permission to manage alerts and appointments. The otherToken field is a JWT for a different test workshop. Keep the fixture file outside the repository.

Run npm test once per fresh fixture and stack. The scenarios write synthetic telemetry and appointments. They exercise Kafka, Kong, MongoDB alert history and PostgreSQL appointments using real services, with workshop identity and the email provider supplied by the isolated fixture. This suite is independent of the sequential HTTP smoke test.

US08 sends the original 88% brake wear and 115 °C transmission temperature examples, plus readings just below each threshold. The samples are synthetic acceptance fixtures. Engine coolant temperature remains a separate measurement.
