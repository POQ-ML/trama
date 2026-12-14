import { createContext } from "react";

/** Lets page-level controls open mobile navigation and refresh shell data. */
export const ShellContext = createContext<{ openNav: () => void; refreshProjects: () => void }>({
  openNav: () => undefined,
  refreshProjects: () => undefined,
});
