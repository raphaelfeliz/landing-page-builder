// Landing Page Builder Configuration
// This file defines which sections and widgets are included in the build

module.exports = {
  // HTML sections to include (in order)
  sections: [
    'header.htm',
    'comece agora.htm',
    'planos.htm',
    'grandes redes.htm',
    'amil dental.htm',
    'diferenciais.htm'
  ],

  // JavaScript widgets to inject
  widgets: [
    'whatsapp-widget.js'
  ],

  // Build output settings
  output: {
    file: 'index.html',
    title: 'Landing Page - Built with Landing Page Builder'
  }
};
