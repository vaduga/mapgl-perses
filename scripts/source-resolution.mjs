import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const corePackage = JSON.parse(
  readFileSync(resolve("../mapgl/panel-core/package.json"), "utf8"),
);
// The sibling core checkout shares the shell's runtimes; package exports choose src entries.
export const runtimeDependencies = [
  ...Object.keys({ ...corePackage.peerDependencies, ...corePackage.dependencies }),
  "react-dom",
];
