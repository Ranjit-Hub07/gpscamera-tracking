export const runtime = "nodejs";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (!lat || !lng) {
    return Response.json({ error: "lat and lng are required" }, { status: 400 });
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          "Accept-Language": "en",
          "User-Agent": "GeoTrackApp/1.0 (https://localhost)",
          "Accept": "application/json",
        },
        signal: controller.signal,
      }
    );
    clearTimeout(timeoutId);

    if (!res.ok) {
      return Response.json({ error: "Geocoding upstream error" }, { status: res.status });
    }

    const data = await res.json();
    return Response.json(data, {
      headers: {
        // Cache for 5 minutes — same coords don't need re-fetching
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    const message = err.name === "AbortError" ? "Geocoding timeout" : "Geocoding failed";
    return Response.json({ error: message }, { status: 503 });
  }
}
