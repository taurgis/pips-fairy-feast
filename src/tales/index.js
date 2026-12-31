/** @file The tales that are in the book. Each is fetched when it is opened; nothing else imports a tale. */

export const TALES = Object.freeze({
  red: () => import('./red/index.js'),
});
