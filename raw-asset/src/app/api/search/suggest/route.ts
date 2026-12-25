import { NextRequest, NextResponse } from "next/server";
import { getSearchSuggestions } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const suggestions = await getSearchSuggestions(query, 6);
  return NextResponse.json(suggestions, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
