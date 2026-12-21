// Renders a server error, including per-field validation messages, as one string.
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err.response?.data;
  if (!data) return fallback;
  if (data.errors?.length) return data.errors.join('; ');
  return data.message || fallback;
}
