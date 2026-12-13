export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Méthode non autorisée"
    });
  }

  try {
    const key = process.env.GEMINI_API_KEY;

    if (!key) {
      return res.status(500).json({
        error: "GEMINI_API_KEY manquante sur Vercel"
      });
    }

    const model = "gemini-2.5-flash-native-audio-preview-12-2025";

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1alpha/auth_tokens",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          uses: 1,
          expireTime: new Date(
            Date.now() + 30 * 60 * 1000
          ).toISOString(),
          newSessionExpireTime: new Date(
            Date.now() + 60 * 1000
          ).toISOString(),
          liveConnectConstraints: {
            model: "models/" + model,
            config: {
              responseModalities: ["AUDIO"]
            }
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || JSON.stringify(data)
      });
    }

    return res.status(200).json({
      token: data.name,
      model: model
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
}
