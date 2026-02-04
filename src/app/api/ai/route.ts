import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { messages } = await req.json();

        const apiKey = process.env.OPENROUTER_API_KEY;
        const model = process.env.OPENROUTER_MODEL || "arcee-ai/arcee-trinity";

        if (!apiKey) {
            return new NextResponse("OpenRouter API Key missing", { status: 500 });
        }

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "VibeChat",
            },
            body: JSON.stringify({
                "model": model,
                "messages": messages,
            })
        });

        if (!response.ok) {
            const error = await response.text();
            console.error("[OPENROUTER_ERROR]", error);
            return new NextResponse("Error from OpenRouter", { status: response.status });
        }

        const data = await response.json();
        const reply = data.choices[0].message;

        return NextResponse.json(reply);

    } catch (error) {
        console.log("[AI_POST]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
