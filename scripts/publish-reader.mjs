import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../",import.meta.url));
const scratch = await mkdtemp(join(tmpdir(),"mindstash-pages-index-"));
const env = {...process.env,GIT_INDEX_FILE:join(scratch,"index")};
const git = (args,input) => execFileSync("git",args,{cwd:root,env,input,encoding:"utf8"}).trim();
try {
  // Only the build manifest can enter the public branch, even if dist has unrelated files.
  const { publishedFiles } = await import("./build-reader.mjs");
  const identity = git(["var","GIT_AUTHOR_IDENT"]);
  if (!identity.includes("<76644841+Swaroop29@users.noreply.github.com>")) throw Error("Configure the repository owner as the commit author.");
  git(["read-tree","--empty"]);
  for (const file of [...publishedFiles,".nojekyll"]) {
    const bytes=file===".nojekyll" ? Buffer.alloc(0) : await readFile(join(root,"dist","mindstash",file));
    const hash=git(["hash-object","-w","--stdin"],bytes);
    git(["update-index","--add","--cacheinfo","100644",hash,file]);
  }
  const tree=git(["write-tree"]);
  const ref="refs/heads/gh-pages";
  const existing=git(["ls-remote","--heads","origin",ref]);
  const args=["commit-tree",tree];
  if (existing) {
    git(["fetch","--quiet","origin",ref]);
    const parent=git(["rev-parse","FETCH_HEAD"]);
    if(tree===git(["rev-parse",parent+"^{tree}"])) {
      console.log("The public branch already contains this build.");
      process.exitCode=0;
    } else args.push("-p",parent);
  }
  if (!existing || args.includes("-p")) {
    const commit=git([...args,"-m","Publish MindStash reader from "+git(["rev-parse","--short","HEAD"])]);
    git(["-c","credential.https://github.com.username=Swaroop29","push","origin",commit+":"+ref]);
    console.log("Published static branch "+commit+".");
  }
} finally { await rm(scratch,{recursive:true,force:true}); }
