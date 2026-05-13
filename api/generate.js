export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  const { prompt, type } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Falta prompt" });
  }

  const systemPrompt = `
Sos Nexora AI, un asistente para crear productos digitales.
Respondé en español.
Siempre devolvé:
1. Idea principal
2. Features
3. Roadmap
4. Stack recomendado
5. Monetización
`;

  const finalPrompt = `
Tipo: ${type}
Pedido del usuario: ${prompt}

${systemPrompt}
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: finalPrompt }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No pude generar respuesta.";

    res.status(200).json({ text });
  } catch (error) {
    res.status(500).json({ error: "Error generando respuesta" });
  }
}