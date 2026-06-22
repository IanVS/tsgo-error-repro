import { createRootRoute, createRoute, createRouter, redirect } from "@tanstack/react-router";

const rootRoute = createRootRoute();
const agentRoute = createRoute({ getParentRoute: () => rootRoute, path: "/agents/$agentName" });
const agentIndexRoute = createRoute({ getParentRoute: () => agentRoute, path: "/" });
const sessionRoute = createRoute({ getParentRoute: () => agentRoute, path: "/$sessionId" });
const routeTree = rootRoute.addChildren([agentRoute.addChildren([agentIndexRoute, sessionRoute])]);
const router = createRouter({ routeTree });
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// A) plain redirect, no `from` — expected OK (this is the repo's fix)
redirect({
  to: "/agents/$agentName/$sessionId",
  params: { agentName: "a", sessionId: "s" },
});

// B) plain redirect WITH explicit `from` (no Omit wrapper) — does `from` alone trigger it?
redirect({
  from: "/agents/$agentName/",
  to: "/agents/$agentName/$sessionId",
  params: { agentName: "a", sessionId: "s" },
});

// C) route-bound redirect (`from` pinned via Omit<RedirectOptions, "from">) — known FAIL
agentIndexRoute.redirect({
  to: "/agents/$agentName/$sessionId",
  params: { agentName: "a", sessionId: "s" },
});
