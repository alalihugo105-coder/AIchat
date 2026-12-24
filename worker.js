
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { ...cors, "Content-Type": "application/json" }
      });

    if (request.method === "GET") {
      return json({ message: "AIchat Core fonctionne !" });
    }

    if (request.method !== "POST") {
      return json({ error: "Méthode non autorisée" }, 405);
    }

    const url = new URL(request.url);

    if (url.pathname === "/generate-image") {
      try {
        const body = await request.json();

        if (!body.prompt || !body.prompt.trim()) {
          return json({ error: "Écris une description de ton image." }, 400);
        }

        if (!env.AI) {
          return json({ error: "Le moteur Workers AI n'est pas connecté." }, 500);
        }

        const result = await env.AI.run(
          "@cf/black-forest-labs/flux-1-schnell",
          { prompt: body.prompt }
        );

        return json({
          image: result.image,
          format: "jpeg"
        });
      } catch (error) {
        return json({
          error: "La génération a échoué.",
          details: String(error)
        }, 500);
      }
    }

    return json({ error: "Route inconnue." }, 404);
  }
};
