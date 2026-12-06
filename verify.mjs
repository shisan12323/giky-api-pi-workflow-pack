import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [runtimePath, workDir, agentDir, sourceDir] = process.argv.slice(2);
const { DefaultResourceLoader } = await import(pathToFileURL(runtimePath));
const loader = new DefaultResourceLoader({
  cwd: workDir, agentDir, noExtensions: true, noContextFiles: true,
});
await loader.reload();
const { skills, diagnostics } = loader.getSkills();
const expected = (await readdir(join(sourceDir, "skills"))).sort();
assert.equal(expected.length, 20);
assert.deepEqual(diagnostics, []);
assert.deepEqual(skills.map(({name}) => name).sort(), expected);
for (const skill of skills) {
  const original = resolve(sourceDir, "skills", skill.name, "SKILL.md");
  assert.deepEqual(await readFile(skill.filePath), await readFile(original));
}
console.log("Pi 1.8.0 installed and discovered the same 20 skill files without a model session.");
