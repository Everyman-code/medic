// Abdullah Oussan | Abdullah Corp
// Shared Gemini API key loader for Supabase Edge Functions.
// Keep the actual key in Supabase Secrets, not in GitHub.

export const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
