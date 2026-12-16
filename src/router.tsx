import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();
  const configuredBasepath = process.env["ROUTER_BASEPATH"];
  const basepathOptions =
    typeof window !== "undefined"
      ? window.location.pathname.startsWith("/share-the-file")
        ? { basepath: "/share-the-file" }
        : {}
      : configuredBasepath
        ? { basepath: configuredBasepath }
        : {};

  const router = createRouter({
    routeTree,
    ...basepathOptions,
    context: { queryClient },
    scrollRestoration: true,
    defaultErrorComponent: ({ error }) => <main role="alert"><h1>This page couldn’t load</h1><p>{error instanceof Error ? error.message : "Please try again."}</p></main>,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
