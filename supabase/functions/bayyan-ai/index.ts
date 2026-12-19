
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MODEL = "gemini-3.5-flash-lite";

function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return response({ error: "Method not allowed" }, 405);
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");

    if (!apiKey) {
      return response({
        error: "GEMINI_API_KEY is not configured",
      }, 500);
    }

    const body = await req.json();

    const mode = body.mode || "chat";
    const topic = body.topic || "";
    const prompt = body.prompt || "";
    const language = body.language || "English";

    if (!["lesson", "chat"].includes(mode)) {
      return response({ error: "Invalid mode" }, 400);
    }

    let instruction = "";

    if (mode === "lesson") {
      instruction = `
You are BAYYAN, an expert language teacher.

Create a complete interactive ${language} lesson
about this topic: ${topic}.

Return ONLY valid JSON with this exact structure:

{
  "title": "Lesson title",
  "vocabulary": [
    {
      "word": "word",
      "meaning": "Arabic meaning",
      "pronunciation": "Arabic pronunciation",
      "example": "Example sentence"
    }
  ],
  "questions": [
    {
      "question": "Question",
      "options": ["A", "B", "C", "D"],
      "answer": "Correct option",
      "explanation": "Arabic explanation"
    }
  ],
  "sentenceWords": ["word1", "word2", "word3"],
  "correctSentence": "Correct sentence",
  "conversation": [
    {
      "speaker": "Teacher",
      "text": "Dialogue"
    },
    {
      "speaker": "Student",
      "text": "Dialogue"
    }
  ]
}

Requirements:
- Provide useful vocabulary.
- Include at least 5 questions.
- Make sentenceWords match correctSentence.
- Include a practical conversation.
- Explanations should be in Arabic.
- All lesson content must match ${language}.
- Do not use Markdown or code fences.
`;
    } else {
      instruction = `
You are BAYYAN AI, a helpful multilingual assistant.

Answer the user's message naturally and clearly.

User message:
${prompt}

If the user asks in Arabic, respond in Arabic.
If the user asks in English, respond in English.
`;
    }

    const maxAttempts = 3;
    let geminiResponse: Response | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        geminiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [{ text: instruction }],
                },
              ],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 8192,
                ...(mode === "lesson"
                  ? { responseMimeType: "application/json" }
                  : {}),
              },
            }),
          },
        );

        if (
          geminiResponse.ok ||
          ![429, 500, 502, 503, 504].includes(geminiResponse.status)
        ) {
          break;
        }

        console.error(
          `Gemini temporary error: ${geminiResponse.status}, attempt ${attempt}`,
        );
      } catch (error) {
        console.error("Gemini request failed:", error);

        if (attempt === maxAttempts) {
          throw error;
        }
      }

      if (attempt < maxAttempts) {
        await new Promise((resolve) =>
          setTimeout(resolve, attempt * 1500)
        );
      }
    }

    if (!geminiResponse) {
      return response({ error: "Gemini did not respond" }, 502);
    }

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();

      console.error("Gemini API error:", errorText);

      return response({
        error: "Gemini API request failed",
        details: errorText,
        status: geminiResponse.status,
      }, 502);
    }

    const geminiData = await geminiResponse.json();

    const candidate = geminiData.candidates?.[0];

    const resultText =
      candidate?.content?.parts
        ?.map((part: { text?: string }) => part.text || "")
        .join("")
        .trim();

    if (!resultText) {
      console.error("Empty Gemini response:", geminiData);

      return response({
        error: "Gemini returned an empty response",
        finishReason: candidate?.finishReason || null,
      }, 502);
    }

    if (mode === "lesson") {
      const cleaned = resultText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/, "")
        .replace(/\s*```$/, "")
        .trim();

      let lesson;

      try {
        lesson = JSON.parse(cleaned);
      } catch {
        console.error("Invalid lesson JSON:", cleaned);

        return response({
          error: "Gemini returned invalid lesson JSON",
        }, 502);
      }

      const requiredFields = [
        "title",
        "vocabulary",
        "questions",
        "sentenceWords",
        "correctSentence",
        "conversation",
      ];

      for (const field of requiredFields) {
        if (!(field in lesson)) {
          return response({
            error: `Missing lesson field: ${field}`,
          }, 502);
        }
      }

      return response({
        result: JSON.stringify(lesson),
        mode,
        language,
        finishReason: candidate.finishReason,
      });
    }

    return response({
      result: resultText,
      mode,
      finishReason: candidate.finishReason,
    });

  } catch (error) {
    console.error("BAYYAN function error:", error);

    return response({
      error: error instanceof Error
        ? error.message
        : "Internal server error",
    }, 500);
  }
});
