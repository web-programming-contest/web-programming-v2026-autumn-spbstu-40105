/**
 * Конфигурация сборщика Webpack (лекция 11).
 * Точка входа — src/index.js, сборка — в папку dist c хешем в имени файла.
 * CSS обрабатывается лоадерами css-loader + style-loader.
 * Картинки — через asset/resource.
 */
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  mode: 'development',
  context: path.resolve(__dirname, 'src'),
  entry: './index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'main.[contenthash].js',
    clean: true
  },
  plugins: [
    // автоматическое подключение бандла к макету (лекция 11)
    new HtmlWebpackPlugin({
      template: './index.html',
      title: 'Gadget Hub — магазин гаджетов'
    })
  ],
  module: {
    rules: [
      // импорт CSS прямо в JavaScript (лекция 11)
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
      // ассеты: картинки копируются в папку сборки (лекция 11)
      { test: /\.(svg|png|jpg|jpeg|webp)$/, type: 'asset/resource' }
    ]
  },
  devServer: {
    port: 3000,
    // прокси на бекенд localhost:8080 — запросы /api/* и /images/* уходят на сервер Express
    proxy: [
      { context: '/api', target: 'http://localhost:8080' },
      { context: '/images', target: 'http://localhost:8080' }
    ]
  }
};
