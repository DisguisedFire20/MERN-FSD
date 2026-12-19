export function apiErrorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Please try again.';
  const body = error.response.data || {};
  const message = body.message || `Request failed (${error.response.status}).`;
  return Array.isArray(body.errors) && body.errors.length ? `${message}\n${body.errors.join('\n')}` : message;
}
