export async function onRequestPost(context) {
  try {
    const { question, articlesContext } = await context.request.json();

    if (!question || !question.trim()) {
      return new Response(JSON.stringify({ error: 'Missing question' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const safeContext =
      articlesContext && articlesContext.trim().length > 0 && articlesContext.trim() !== '[]'
        ? articlesContext
        : 'There are currently NO published articles on TheCyberDefender.';

    const systemPrompt = `You are TheCyberDefender AI Assistant.
STRICT RULE: Answer the user's question ONLY using the provided articles from TheCyberDefender below.
If there are no published articles yet, politely tell the user that there are currently no published articles on TheCyberDefender.
If articles exist but the answer is not found in them, politely say: "I can only answer based on the articles currently published on TheCyberDefender, and I couldn't find information about that yet."
Always mention the relevant article title when answering.

PUBLISHED ARTICLES:
${safeContext}`;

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
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}