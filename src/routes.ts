import {
  type RouteConfig,
  index,
  prefix as withPrefix,
  route,
} from "@react-router/dev/routes";

const appRoutes = (locale: string) => [
  index("routes/home.tsx", { id: `${locale}/home` }),
  route("download", "routes/download.tsx", { id: `${locale}/download` }),
  route("community", "routes/community.tsx", { id: `${locale}/community` }),
  route("docs/*", "routes/docs.tsx", { id: `${locale}/docs` }),
];

export default [
  ...appRoutes("zh"),
  ...withPrefix("en", appRoutes("en")),
  ...withPrefix("ja", appRoutes("ja")),
  route("downloadbadge/:variant?", "routes/downloadbadge.ts", {
    id: "downloadbadge",
  }),
  route("*", "routes/not-found.tsx", { id: "not-found" }),
] satisfies RouteConfig;
