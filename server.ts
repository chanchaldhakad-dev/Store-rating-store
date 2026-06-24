import path from "path";
import express from "express";
import app from "./backend/app";

const PORT = 3000;
const HOST = "0.0.0.0";

async function bootServer() {
  // Mount API endpoints first from the backend app
  // app is already pre-configured with /api/... routes

  if (process.env.NODE_ENV !== "production") {
    console.log("[Server] Running in DEVELOPMENT mode. Injecting Vite middleware...");
    
    // Dynamically import Vite to avoid loading it in production bundles
    const { createServer: createViteServer } = await import("vite");
    
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    // Serve dev assets through Vite middleware
    app.use(vite.middlewares);
  } else {
    console.log("[Server] Running in PRODUCTION mode. Serving built static files...");
    const distPath = path.join(process.cwd(), "dist");
    
    // Serve static files from /dist
    app.use(express.static(distPath));
    
    // Fallback for SPA routing
    app.get("*", (req, res, next) => {
      // If the request is for an API path, don't serve index.html (let it fail or pass)
      if (req.path.startsWith("/api/")) {
        return next();
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`\x1b[32m[Server Ready] Host: http://${HOST}:${PORT}\x1b[0m`);
  });
}

bootServer().catch((err) => {
  console.error("Failed to start full-stack server:", err);
});
