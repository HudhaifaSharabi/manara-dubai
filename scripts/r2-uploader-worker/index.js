// Temporary bulk-upload Worker: PUT /<object-key> with header "x-upload-secret".
// Deploy with Wrangler, upload, then delete: `npx wrangler delete --name manara-r2-uploader`.
const worker = {
  async fetch(request, env) {
    if (!env.UPLOAD_SECRET || request.headers.get("x-upload-secret") !== env.UPLOAD_SECRET) {
      return new Response("Forbidden", { status: 403 });
    }
    const key = decodeURIComponent(new URL(request.url).pathname.replace(/^\/+/, ""));
    if (!key || key.includes("..")) return new Response("Bad key", { status: 400 });

    if (request.method === "PUT") {
      await env.BUCKET.put(key, request.body, {
        httpMetadata: {
          contentType: request.headers.get("content-type") || "application/octet-stream",
          cacheControl: "public, max-age=31536000, immutable",
        },
      });
      return new Response("OK");
    }
    if (request.method === "HEAD") {
      const obj = await env.BUCKET.head(key);
      return new Response(null, { status: obj ? 200 : 404 });
    }
    return new Response("Method not allowed", { status: 405 });
  },
};

export default worker;
