const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  entry: './src/app.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react'],
          },
        },
      },
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/index.html',
      filename: 'index.html',
    }),
  ],
  devServer: {
    static: {
      directory: path.join(__dirname, 'dist'),
    },
    compress: false,
    host: '0.0.0.0',
    allowedHosts: 'all',
    port: 3333,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        ws: false,
        timeout: 0,
        proxyTimeout: 0,
        onProxyReq: (proxyReq, req) => {
          try {
            const isSse = req.url.includes('/runs/stream') || req.url.includes('/history');
            if (isSse) {
              proxyReq.setHeader('Accept', 'text/event-stream');
              proxyReq.setHeader('Cache-Control', 'no-cache');
              proxyReq.setHeader('Connection', 'keep-alive');
            }
          } catch (_) {}
        },
        onProxyRes: (proxyRes, req) => {
          try {
            const isSse = req.url.includes('/runs/stream') || req.url.includes('/history');
            if (isSse) {
              if (proxyRes.headers['content-encoding']) {
                delete proxyRes.headers['content-encoding'];
              }
              proxyRes.headers['Cache-Control'] = 'no-cache';
              proxyRes.headers['Connection'] = 'keep-alive';
            }
          } catch (_) {}
        },
      },
    },
  },
  resolve: {
    extensions: ['.js', '.jsx'],
  },
}; 