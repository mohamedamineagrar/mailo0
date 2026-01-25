export async function POST(req) {
  try {
    const body = await req.json();

    if (!body.emails || !Array.isArray(body.emails)) {
      return new Response(
        JSON.stringify({ error: "Invalid request format: 'emails' must be an array." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Appel au backend Flask
    const flaskRes = await fetch("http://localhost:5000/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emails: body.emails }),
    });

    const data = await flaskRes.json();

    if (!flaskRes.ok) {
      return new Response(
        JSON.stringify({
          error: "Flask backend error",
          details: data.error || data,
        }),
        {
          status: flaskRes.status,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Extraire predictions et probabilities depuis results
    const predictions = data.results.map(r => r.prediction);
    const probabilities = data.results.map(r => r.probabilities);

    return new Response(
      JSON.stringify({ predictions, probabilities }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );

  } catch (err) {
    console.error("Proxy error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: err.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
