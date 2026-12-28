// Solo lo que usan las ilustraciones de prueba; evita sumar @types/react-dom.
declare module "react-dom/server" {
  export function renderToStaticMarkup(element: import("react").ReactElement): string;
}
