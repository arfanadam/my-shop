export function safeError(message: string = 'An unexpected error occurred') {
  return new Response(
    JSON.stringify({ error: message }),
    { status: 500, headers: { 'Content-Type': 'application/json' } }
  );
}

export function validationError(errors: { field: string; message: string }[]) {
  return new Response(
    JSON.stringify({ error: 'Validation failed', details: errors }),
    { status: 400, headers: { 'Content-Type': 'application/json' } }
  );
}

export function notFound(resource: string = 'Resource') {
  return new Response(
    JSON.stringify({ error: `${resource} not found` }),
    { status: 404, headers: { 'Content-Type': 'application/json' } }
  );
}

export function badRequest(message: string) {
  return new Response(
    JSON.stringify({ error: message }),
    { status: 400, headers: { 'Content-Type': 'application/json' } }
  );
}

export function success(data: unknown, status: number = 200) {
  return new Response(
    JSON.stringify(data),
    { status, headers: { 'Content-Type': 'application/json' } }
  );
}