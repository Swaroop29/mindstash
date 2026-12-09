import { mkdir, copyFile, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = resolve(root,"dist/mindstash");
const files = {
  "library.js":"app/library.js", "offline.js":"app/offline.js", "manifest.webmanifest":"app/manifest.webmanifest",
  "vendor/fsrs.js":"node_modules/ts-fsrs/dist/index.umd.js",
  "vendor/pdf.min.mjs":"node_modules/pdfjs-dist/build/pdf.min.mjs",
  "vendor/pdf.worker.min.mjs":"node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
  "vendor/FSRS-LICENSE":"node_modules/ts-fsrs/LICENSE", "vendor/PDF-LICENSE":"node_modules/pdfjs-dist/LICENSE"
};
for (const size of [192,512]) files["icons/mindstash-"+size+".png"]="app/icons/mindstash-"+size+".png";
for (const name of ["idea-covers","featured-steps"]) files["assets/"+name+".png"]="docs/prototypes/assets/"+name+".png";
for (const name of ["rich-dad-poor-dad","atomic-habits","elements-of-computing-systems"]) files["assets/"+name+".webp"]="app/"+name+".webp";
for (const [target,source] of Object.entries(files)) {
  const dest=resolve(output,target); await mkdir(dirname(dest),{recursive:true});
  await copyFile(resolve(root,source),dest);
}
const html=(await readFile(resolve(root,"app/index.html"),"utf8")).replace("<html ",'<html data-static ');
await writeFile(resolve(output,"index.html"),html);
console.log("Static reader built at "+output);
