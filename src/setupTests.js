import '@testing-library/jest-dom';

if (typeof globalThis.TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('util');
  globalThis.TextEncoder = TextEncoder;
  globalThis.TextDecoder = TextDecoder;
}

globalThis.__VITE_ENV__ = {
  VITE_API_URL: 'https://tienda-moda-api.onrender.com/api/v1',
};
