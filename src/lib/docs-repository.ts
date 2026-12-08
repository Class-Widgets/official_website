export const DOCS_REPOSITORY = "https://github.com/Class-Widgets/official_website";
export const DOCS_REPOSITORY_BRANCH = "main";
export const DOCS_CONTENT_DIRECTORY = "content/docs";

export function docsEditUrl(filePath: string) {
  const encodedPath = filePath.split("/").map(encodeURIComponent).join("/");
  return `${DOCS_REPOSITORY}/edit/${DOCS_REPOSITORY_BRANCH}/${DOCS_CONTENT_DIRECTORY}/${encodedPath}`;
}
