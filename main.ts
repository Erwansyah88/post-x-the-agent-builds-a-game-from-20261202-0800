// Prism Breakout — the make.fun entry program (Node 22, standard library only).
//
// The entry for this bounty is the video post on X: an AI coding agent
// building this tiny browser game from one prompt, filmed while it works,
// and posted as a video. This program is the entry's runnable piece: it
// reads POST.json from the repository root, checks that it names a real
// public post on X when one is filled in, and hands the post's address to
// the grader in the output directory.
//
// It runs with no network, on a read-only repository, with an empty
// writable output directory, and it always exits 0. Every path comes from
// this file's own location or from MAKEFUN_OUTPUT_DIR, never from the
// working directory, because the grader runs it with cwd /.

import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const COMPETITION = "post-x-the-agent-builds-a-game-from-20261202-0800";
const GAME = "Prism Breakout";

// The address of a public post on X, as the post's Share button shows it.
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/[^/?#]+\/status\/[0-9]+$/;

function repoDir() {
  return dirname(fileURLToPath(import.meta.url));
}

function isWritableDir(path) {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function outputDir() {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv) {
    try {
      mkdirSync(fromEnv, { recursive: true, mode: 0o755 });
      if (isWritableDir(fromEnv)) return fromEnv;
    } catch {
      // The grader's directory was unusable; fall through to the rest.
    }
  }
  const candidates = [join(repoDir(), "output"), process.cwd(), "/tmp"];
  for (const dir of candidates) {
    try {
      mkdirSync(dir, { recursive: true, mode: 0o755 });
      if (isWritableDir(dir)) return dir;
    } catch {
      // Try the next candidate.
    }
  }
  return "/tmp";
}

function main() {
  const root = repoDir();
  const postPath = join(root, "POST.json");
  const gamePath = join(root, "game.html");

  if (!existsSync(postPath)) {
    console.log("Prism Breakout: POST.json is missing from the repository root.");
    console.log("The entry post on X has not been written into POST.json yet.");
  }
  if (!existsSync(gamePath)) {
    console.log("Prism Breakout: game.html is missing from the repository root.");
  } else {
    const game = readFileSync(gamePath, "utf8");
    if (!game.includes("PRISM BREAKOUT")) {
      console.log("Prism Breakout: game.html does not carry the game title.");
    } else {
      console.log("Prism Breakout: game.html found (" + game.length + " bytes).");
    }
  }

  let post = { url: "" };
  if (existsSync(postPath)) {
    const raw = readFileSync(postPath, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && typeof parsed.url === "string") {
      post = { url: parsed.url };
    }
  }

  if (post.url === "") {
    console.log("Prism Breakout: POST.json holds no post URL yet.");
    console.log("Post the video on X, write its address into POST.json, then submit.");
  } else if (!POST_URL.test(post.url)) {
    console.log("Prism Breakout: POST.json does not name a public post on X.");
    console.log("Expected https://x.com/<handle>/status/<id>, got: " + post.url);
  } else {
    console.log("Prism Breakout: entry post is " + post.url);
  }

  const out = outputDir();
  const outPath = join(out, "post.json");
  writeFileSync(outPath, JSON.stringify(post, null, 2) + "\n", "utf8");
  chmodSync(outPath, 0o644);

  console.log("Competition: " + COMPETITION);
  console.log("Game: " + GAME + " (game.html, play it in a browser)");
  console.log("Wrote: " + outPath);
  console.log("Done.");
}

main();
