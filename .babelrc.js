module.exports = {
  plugins: [
    ['@babel/plugin-proposal-decorators', { 
      legacy: true,
      decoratorsBeforeExport: true 
    }],
    '@babel/plugin-proposal-class-properties',
  ],
  presets: [
    ['@babel/preset-env', {
      targets: { node: 'current' },
    }],
  ],
};
