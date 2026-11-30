const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { setTimeout: delay } = require('node:timers/promises');
const { BeforeAll, Before, Given, When, Then, setDefaultTimeout } = require('@cucumber/cucumber');

const alertPath = '/iot/alerts';
const dtcCodes = ['P0300', 'P0420', 'P0171', 'P0455', 'P0500', 'P0117', 'P0562', 'P0700', 'P0101', 'P0130', 'P0440', 'P0128'];
const sensors = {
  'Nivel Desgaste Frenos': {
    field: 'brake_wear_percent', code: 'ANOMALY_BRAKE_WEAR_WARNING', severity: 'WARNING',
    label: 'Alerta Amarilla de Desgaste',
  },
  'Temperatura Transmisión': {
    field: 'transmission_temp_c', code: 'ANOMALY_TRANSMISSION_OVERHEAT_CRITICAL', severity: 'CRITICAL',
    label: 'Alerta Roja de Sobrecalentamiento',
  },
};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let scenarioIndex = 0;
let environment;

setDefaultTimeout(100_000);

function compose(args, input) {
  const [command, ...prefix] = environment.compose;
  const result = spawnSync(command, [...prefix, 'exec', '-T', ...args], {
    input, encoding: 'utf8', timeout: 35_000, windowsHide: true,
  });
  assert.equal(result.error?.code ?? result.status, 0, 'Isolated Compose command failed');
  return result.stdout.trim();
}

async function request(method, path, { body, otherTenant = false } = {}) {
  const { gateway, fixture } = environment;
  return fetch(new URL('api/v1' + path, gateway), {
    method,
    headers: {
      Authorization: 'Bearer ' + (otherTenant ? fixture.otherToken : fixture.token),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8_000),
  });
}

async function expectStatus(response, status) {
  assert.equal(response.status, status);
  return response.json();
}

function telemetry(vehicle, code) {
  return {
    id: randomUUID(), tenant_id: environment.fixture.tenant, vehicle_id: vehicle,
    device_id: 'driveos-cucumber-test', timestamp: new Date().toISOString(),
    location: { latitude: -12.05, longitude: -77.04 },
    obd: { engine_rpm: 1300, speed_kmh: 12, dtcs: [code] },
  };
}

function publish(...events) {
  compose(['kafka', '/opt/kafka/bin/kafka-console-producer.sh', '--bootstrap-server', 'kafka:9092',
    '--topic', 'telemetry.raw'], events.map(event => JSON.stringify(event)).join('\n') + '\n');
}

async function alertFor(event, currentAlertId) {
  const until = Date.now() + 30_000;
  do {
    const path = alertPath + '?vehicle_id=' + encodeURIComponent(event.vehicle_id);
    const rows = await expectStatus(await request('GET', path), 200);
    const match = rows.find(alert => (!currentAlertId || alert.id === currentAlertId) &&
      alert.event_history.some(occurrence => occurrence.telemetry_id === event.id));
    if (match) return match;
    await delay(350);
  } while (Date.now() < until);
  assert.fail('Kong never returned the alert for the published telemetry event');
}

async function newAlert(vehicle, code) {
  const event = telemetry(vehicle, code);
  publish(event);
  return alertFor(event);
}

function changeStatus(alert, status, options = {}) {
  return request('PATCH', alertPath + '/' + alert.id + '/status', {
    body: { status, reason: options.reason },
    otherTenant: options.otherTenant,
  });
}

function reserve(alert, body) {
  return request('POST', alertPath + '/' + alert.id + '/schedule-service', { body });
}

BeforeAll(async () => {
  const filename = process.env.DRIVEOS_TEST_FIXTURE;
  assert(filename, 'Set DRIVEOS_TEST_FIXTURE to the isolated fixture JSON');
  const fixture = JSON.parse(readFileSync(filename, 'utf8'));
  for (const key of ['tenant', 'vehicle', 'vehicle2', 'branch', 'tech', 'actor']) {
    assert.match(fixture[key] ?? '', uuid, 'Invalid fixture UUID: ' + key);
  }
  assert.notEqual(fixture.vehicle, fixture.vehicle2, 'Two distinct vehicles are required');
  assert(fixture.token && fixture.otherToken && fixture.token !== fixture.otherToken, 'Two workshop JWTs are required');
  const gateway = new URL(process.env.DRIVEOS_TEST_GATEWAY ?? 'http://127.0.0.1:49801/');
  assert(['127.0.0.1', 'localhost', '[::1]'].includes(gateway.hostname) && gateway.pathname === '/',
    'Set the gateway to the loopback address of the isolated stack');
  const command = JSON.parse(process.env.DRIVEOS_TEST_COMPOSE ?? '["docker","compose"]');
  assert(Array.isArray(command) && command.length > 0 && command.every(arg => typeof arg === 'string'),
    'DRIVEOS_TEST_COMPOSE must be a JSON array of command arguments');
  environment = { fixture, gateway, compose: command };
  const resources = await expectStatus(await request('GET', '/appointments/resources?branchId=' + fixture.branch), 200);
  assert(resources.bays.some(bay => bay.number === 1), 'Bay 1 must exist in the seeded workshop');
  assert(resources.technicians.some(person => person.id === fixture.tech), 'The seeded technician must be available');
});

Before(function () {
  const start = new Date(Date.now() + 4 * 86_400_000);
  start.setUTCHours(14 + scenarioIndex % 4, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() + Math.floor(scenarioIndex / 4));
  this.code = dtcCodes[scenarioIndex++];
  assert(this.code, 'The isolated suite requires one DTC fixture per scenario');
  this.booking = {
    branch_id: environment.fixture.branch,
    scheduled_start: start.toISOString(),
    scheduled_end: new Date(start.valueOf() + 3_600_000).toISOString(),
    bay_number: 1,
    technician_id: environment.fixture.tech,
  };
});

Given('que existe un vehículo registrado en el taller', function () {
  this.vehicle = environment.fixture.vehicle;
});

When('el procesador consume desde Kafka un evento OBD-II con el código P0300 para ese vehículo', function () {
  this.event = telemetry(this.vehicle, 'P0300');
  publish(this.event);
});

Then('el taller puede consultar una alerta preventiva de código P0300', async function () {
  const alert = await alertFor(this.event);
  assert.equal(alert.code, 'P0300');
  assert.equal(alert.vehicle_id, this.vehicle);
});

Given('que un evento OBD-II ya generó una alerta preventiva para el vehículo', async function () {
  this.event = telemetry(environment.fixture.vehicle, this.code);
  publish(this.event);
  this.alert = await alertFor(this.event);
});

When('se reenvía el mismo evento con el mismo identificador', function () {
  this.probe = telemetry(this.event.vehicle_id, this.event.obd.dtcs[0]);
  publish(this.event, this.probe);
});

Then('el historial de la alerta mantiene una única ocurrencia de ese evento', async function () {
  const alert = await alertFor(this.probe, this.alert.id);
  assert.equal(alert.event_history.filter(occurrence => occurrence.telemetry_id === this.event.id).length, 1);
});

async function ingestReading(field, value, timestamp) {
  const response = await request('POST', '/iot/telemetry', {
    body: {
      vehicle_id: environment.fixture.vehicle, device_id: 'cucumber-preventive-sensor',
      timestamp, location: { latitude: 0, longitude: 0 },
      obd: { engine_rpm: 1200, speed_kmh: 15, coolant_temp_c: 90, [field]: value },
    },
  });
  const receipt = await expectStatus(response, 202);
  assert.equal(receipt.accepted, 1);
}

Given('que el vehículo está registrado y tiene una lectura de {string} justo por debajo de {string}',
  async function (parameter, measured) {
    this.sensor = sensors[parameter];
    assert(this.sensor, 'Unknown preventive sensor example');
    this.threshold = Number.parseFloat(measured);
    assert(Number.isFinite(this.threshold));
    this.belowAt = new Date(Date.now() - 3000).toISOString();
    await ingestReading(this.sensor.field, this.threshold - 0.5, this.belowAt);
  });

When('el parámetro {string} alcanza {string} a través de Ingesta', async function (parameter, measured) {
  assert.equal(this.sensor, sensors[parameter]);
  assert.equal(this.threshold, Number.parseFloat(measured));
  this.thresholdAt = new Date(Date.now() - 1000).toISOString();
  await ingestReading(this.sensor.field, this.threshold, this.thresholdAt);
});

Then('el sistema genera una alerta preventiva de tipo {string}', async function (label) {
  const { code, severity, field } = this.sensor;
  assert.equal(label, this.sensor.label);
  const filters = new URLSearchParams({
    vehicle_id: environment.fixture.vehicle, severity,
    since: this.belowAt, until: new Date().toISOString(),
  });
  const deadline = Date.now() + 30_000;
  do {
    const rows = await expectStatus(await request('GET', alertPath + '?' + filters), 200);
    this.sensorAlert = rows.find(alert => alert.code === code && alert.event_history.some(
      occurrence => Date.parse(occurrence.detected_at) === Date.parse(this.thresholdAt) &&
        occurrence.sensor_values[field] === this.threshold,
    ));
    if (this.sensorAlert) break;
    await delay(350);
  } while (Date.now() < deadline);
  assert(this.sensorAlert, 'The sensor threshold reading did not produce an alert');
  assert.equal(this.sensorAlert.severity, severity);
  assert.equal(this.sensorAlert.vehicle_id, environment.fixture.vehicle);

  filters.set('severity', severity === 'WARNING' ? 'CRITICAL' : 'WARNING');
  const otherSeverity = await expectStatus(await request('GET', alertPath + '?' + filters), 200);
  assert(!otherSeverity.some(alert => alert.id === this.sensorAlert.id));
  filters.set('severity', severity);
  filters.set('since', this.belowAt);
  filters.set('until', this.belowAt);
  const beforeTrigger = await expectStatus(await request('GET', alertPath + '?' + filters), 200);
  assert(!beforeTrigger.some(alert => alert.id === this.sensorAlert.id));
});

Then('la lectura inferior al umbral no figura en esa alerta', function () {
  assert(!this.sensorAlert.event_history.some(
    occurrence => Date.parse(occurrence.detected_at) === Date.parse(this.belowAt),
  ));
});

Given('que una alerta pertenece a un taller distinto del taller autenticado', async function () {
  this.alert = await newAlert(environment.fixture.vehicle, this.code);
});

When('el gestor consulta su bandeja o intenta modificar esa alerta', async function () {
  this.otherResults = await expectStatus(await request('GET', alertPath, { otherTenant: true }), 200);
  this.response = await changeStatus(this.alert, 'IN_REVIEW', { otherTenant: true });
});

Then('la bandeja no incluye la alerta y el intento de modificación responde con HTTP 404', function () {
  assert(!this.otherResults.some(alert => alert.id === this.alert.id));
  assert.equal(this.response.status, 404);
});

async function pendingAlert() {
  this.alert = await newAlert(environment.fixture.vehicle, this.code);
  assert.equal(this.alert.status, 'PENDING');
}

Given('que el gestor tiene una alerta pendiente en su bandeja de monitoreo', pendingAlert);
Given('que el gestor identificó una alerta como falsa alarma', pendingAlert);
Given('que el gestor tiene una alerta activa', pendingAlert);

When('registra que la alerta está en revisión', async function () {
  this.response = await changeStatus(this.alert, 'IN_REVIEW');
});

Then('el servicio registra el estado IN_REVIEW, la fecha y el responsable', async function () {
  const saved = await expectStatus(this.response, 200);
  assert.equal(saved.status, 'IN_REVIEW');
  const change = saved.history.at(-1);
  assert.equal(change.changed_by, environment.fixture.actor);
  assert(Number.isFinite(Date.parse(change.changed_at)));
});

When('registra el descarte con un motivo', async function () {
  this.response = await changeStatus(this.alert, 'DISMISSED', { reason: 'Synthetic false alarm' });
});

Then('el servicio registra el estado DISMISSED y el motivo en el historial', async function () {
  const saved = await expectStatus(this.response, 200);
  assert.equal(saved.status, 'DISMISSED');
  assert.equal(saved.history.at(-1).reason, 'Synthetic false alarm');
});

When('intenta descartarla sin indicar un motivo', async function () {
  this.response = await changeStatus(this.alert, 'DISMISSED');
});

Then('el servicio responde con HTTP 422', function () {
  assert.equal(this.response.status, 422);
});

Given('que el gestor acordó con el cliente una fecha futura con bahía y técnico disponibles', pendingAlert);

Given('que la alerta se encuentra en seguimiento', async function () {
  this.alert = await expectStatus(await changeStatus(this.alert, 'IN_REVIEW'), 200);
  assert.equal(this.alert.status, 'IN_REVIEW');
});

When('el gestor reserva esa fecha para el vehículo asociado', async function () {
  this.response = await reserve(this.alert, this.booking);
});

Then('el servicio responde con HTTP 201 y devuelve la cita vinculada a la alerta', async function () {
  this.saved = await expectStatus(this.response, 201);
  assert.match(this.saved.appointment_id, uuid);
  assert.equal(this.saved.id, this.alert.id);
  assert.equal(this.saved.vehicle_id, this.alert.vehicle_id);
});

Then('la alerta queda atendida con el estado ATTENDED', function () {
  assert.equal(this.saved.status, 'ATTENDED');
});

async function bookedAlert() {
  await pendingAlert.call(this);
  const saved = await expectStatus(await reserve(this.alert, this.booking), 201);
  assert.match(saved.appointment_id, uuid);
  this.appointment = saved.appointment_id;
}

Given('que se creó una cita vinculada a una alerta', bookedAlert);
Given('que el horario solicitado ya está reservado para uno de los recursos', bookedAlert);
Given('que una cita de servicio tiene asignados una bahía y un técnico', bookedAlert);

When('el gestor repite la misma reserva', async function () {
  this.response = await reserve(this.alert, this.booking);
});

Then('el servicio devuelve el mismo identificador de cita', async function () {
  const saved = await expectStatus(this.response, 201);
  assert.equal(saved.appointment_id, this.appointment);
});

Then('la reserva conserva una sola notificación de confirmación en cola', function () {
  assert.match(this.appointment, uuid);
  const count = compose(['postgres', 'psql', '-U', process.env.DRIVEOS_TEST_DB_USER ?? 'phase_owner',
    '-d', process.env.DRIVEOS_TEST_DB_NAME ?? 'fleet', '-v', 'ON_ERROR_STOP=1', '-qtA',
    '-c', "SELECT count(*) FROM appointment_email_outbox WHERE appointment_id='" + this.appointment + "'"]);
  assert.equal(count, '1');
});

When('el gestor intenta reservar el mismo horario desde otra alerta pendiente', async function () {
  this.otherAlert = await newAlert(environment.fixture.vehicle2, this.code);
  this.response = await reserve(this.otherAlert, this.booking);
});

Then('el servicio devuelve HTTP 409 y la segunda alerta sigue pendiente', async function () {
  assert.equal(this.response.status, 409);
  const path = alertPath + '?vehicle_id=' + environment.fixture.vehicle2;
  const rows = await expectStatus(await request('GET', path), 200);
  assert.equal(rows.find(alert => alert.id === this.otherAlert.id)?.status, 'PENDING');
});

When('el gestor cancela la cita', async function () {
  const cancelled = await expectStatus(await request('POST', '/appointments/' + this.appointment + '/cancel', {
    body: { reason: 'Synthetic Cucumber cancellation' },
  }), 200);
  assert.equal(cancelled.status, 'CANCELLED');
});

Then('la bahía y el técnico quedan disponibles para una nueva reserva', async function () {
  const replacement = await newAlert(environment.fixture.vehicle2, this.code);
  const saved = await expectStatus(await reserve(replacement, this.booking), 201);
  assert.match(saved.appointment_id, uuid);
  assert.notEqual(saved.appointment_id, this.appointment);
  assert.equal(saved.bay_number, this.booking.bay_number);
  assert.equal(saved.technician_id, this.booking.technician_id);
});
