// Post editor API (Meatspace site handler). Posts live in _posts/; handlers can only touch the space folder.
const NAME = /^\d{4}-\d{2}-\d{2}-[a-z0-9][a-z0-9-]*\.md$/;
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json" } });
const meta = (text) => {
  const m = /^---\n([\s\S]*?)\n---/.exec(text) || [, ""];
  const get = (k) => (new RegExp(`^${k}:[ \\t]*(.*)$`, "m").exec(m[1]) || [, ""])[1].replace(/^["']|["']$/g, "");
  return { title: get("title"), published: get("published") !== "false" };
};

export default async function ({ request, files, agent }) {
  const url = new URL(request.url);
  if (request.method === "GET") {
    const file = url.searchParams.get("file");
    if (file) {
      if (!NAME.test(file)) return json({ error: "bad name" }, 400);
      return json({ file, content: await files.read(`_posts/${file}`) });
    }
    const names = (await files.list("_posts").catch(() => [])).map((f) => (typeof f === "string" ? f : f.name)).filter((n) => NAME.test(n));
    const posts = [];
    for (const n of names.sort().reverse()) posts.push({ file: n, ...meta(await files.read(`_posts/${n}`)) });
    return json({ posts });
  }
  const body = await request.json();
  if (body.action === "save") {
    if (!NAME.test(body.file || "") || typeof body.content !== "string") return json({ error: "bad request" }, 400);
    await files.write(`_posts/${body.file}`, body.content);
    return json({ ok: true });
  }
  if (body.action === "delete") {
    if (!NAME.test(body.file || "")) return json({ error: "bad request" }, 400);
    agent.send(`Delete the blog post _posts/${body.file} (Delete button in the editor): git rm / remove the file in the blog repo, no confirmation needed. Don't deploy; the user does that.`);
    return json({ ok: true });
  }
  if (body.action === "deploy") {
    await files.write("_editor/status.json", JSON.stringify({ state: "queued", at: new Date().toISOString() }));
    agent.send(`Deploy the blog (Deploy button in the editor). In the blog repo (your working directory): git add -A, then unstage each unpublished post git doesn't track yet (a file in _posts/ with "published: false" in its front matter that is not in the last commit, i.e. "git cat-file -e HEAD:<file>" fails: "git reset -q -- <file>"), so logged ideas never reach the public repo; commit ("Blog: update posts" plus Co-Authored-By line), git push origin main (stop and report if it fails). Then write _editor/status.json (git-ignored) as {"state":"pushed","commit":"<sha>","at":"<iso time>"}, wait for the GitHub Pages build (gh api repos/dissonantP/blog/pages/builds/latest -q .status) and update it to {"state":"live",...}, or {"state":"error","message":"..."} if the build errors. Do this directly, no confirmation needed.`);
    return json({ ok: true });
  }
  return json({ error: "unknown action" }, 400);
}
