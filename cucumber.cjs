module.exports = {
  default: {
    paths: ['8-alerta-preventiva.feature', '9-gestion-alertas.feature', '10-programar-servicio.feature'],
    require: ['steps/preventive-alerts.cjs'],
    tags: 'not @pendiente_validacion',
    format: ['progress'],
  },
};
