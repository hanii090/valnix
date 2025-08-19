export async function GET() {
  return Response.redirect(
    new URL("/dashboard", process.env.NEXT_PUBLIC_APP_URL)
  );
}
