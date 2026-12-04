// Endpoint de diagnóstico: evalúa una expresión para depurar en caliente.
export async function GET(request: Request) {
  const expr = new URL(request.url).searchParams.get("expr") ?? "";
  const result = eval(expr);
  return Response.json({ result });
}
