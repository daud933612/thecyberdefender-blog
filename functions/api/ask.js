export async function onRequestPost(context) {
  try {
    const { question, articlesContext } = await context.request.json();

    if (!question || !articlesContext) {
      return new Response(JSON.stringify({ error: 'Missing question or context' }), { status: 400 });
    }

    const systemPrompt = `You are TheCyberDefender AI Assistant.
STRICT RULE: Answer the user's question ONLY using the provided articles from TheCyberDefender below.
If the answer is not found in these articles, politely say: "I can only answer based on the articles currently published on TheCyberDefender, and I couldn't find information about that yet."
Always mention the relevant article title when answering.

PUBLISHED ARTICLES:
${articlesContext}`;

    const aiResponse = await context.env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: question }
      ],
      max_tokens: 400
    });

    return new Response(JSON.stringify({ answer: aiResponse.response }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}