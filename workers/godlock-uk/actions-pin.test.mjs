import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const workflowDir = join(repoRoot, ".github", "workflows");
const SHA_USE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+@[0-9a-f]{40}$/;

function actionUses(file) {
  const uses = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("#")) continue;
    const match = trimmed.match(/uses:\s*(\S+)/);
    if (match) uses.push(match[1]);
  }
  return uses;
}

describe("SEC-012 GitHub Actions pins", () => {
  it("pins every workflow action to a full commit SHA", () => {
    const names = readdirSync(workflowDir).filter((name) => name.endsWith(".yml") || name.endsWith(".yaml"));
    assert.ok(names.includes("deploy-workers.yml"));
    assert.ok(names.includes("test-workers.yml"));
    const pinned = [];
    for (const name of names) {
      const uses = actionUses(join(workflowDir, name));
      assert.ok(uses.length > 0, name);
      for (const ref of uses) {
        assert.match(ref, SHA_USE, name + " uses " + ref);
        assert.equal(/@v\d/.test(ref), false, ref);
        pinned.push(name + " " + ref);
      }
    }
    assert.ok(pinned.some((line) => line.startsWith("deploy-workers.yml ")));
    assert.ok(pinned.some((line) => line.includes("cloudflare/wrangler-action@")));
  });
});
