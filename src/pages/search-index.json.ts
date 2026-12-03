import type { APIRoute } from "astro";
import { getAllPosts, getAllTags } from "../lib/posts";

export const GET: APIRoute = async () => {
  const [posts, tags] = await Promise.all([getAllPosts(), getAllTags()]);

  const payload = {
    posts: posts.map((post) => ({
      title: post.title,
      slug: post.slug,
      date: post.dateLabel,
      tags: post.tags,
      readingMinutes: post.readingMinutes,
    })),
    tags,
  };

  return new Response(JSON.stringify(payload), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
