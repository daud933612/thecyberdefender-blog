import { getCollection } from 'astro:content';

export async function GET() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);

  const knowledgeBase = posts.map((post) => ({
    title: post.data.title,
    url: `/blog/${post.slug}`,
    tag: post.data.tag || 'Cybersecurity',
    description: post.data.description || '',
    content: post.body
      .replace(/[#*`>_\-|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1200) // Keeps context fast and compact for free-tier limits
  }));

  return new Response(JSON.stringify(knowledgeBase), {
    headers: { 'Content-Type': 'application/json' }
  });
}