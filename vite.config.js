import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BG_GLOBAL_DIR = path.resolve(__dirname, "public/media/00-global");
const VIRTUAL_BG_PLAYLIST_ID = "virtual:bg-playlist";
const RESOLVED_BG_PLAYLIST_ID = `\0${VIRTUAL_BG_PLAYLIST_ID}`;

function scanBgPlaylistFiles() {
  if (!fs.existsSync(BG_GLOBAL_DIR)) {
    return [];
  }
  try {
    return fs
      .readdirSync(BG_GLOBAL_DIR, { withFileTypes: true })
      .filter((entry) => entry.isFile() && /\.mp3$/i.test(entry.name))
      .map((entry) => entry.name)
      .sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
      );
  } catch {
    return [];
  }
}

function bgPlaylistManifestPlugin() {
  return {
    name: "bg-playlist-manifest",
    resolveId(id) {
      if (id === VIRTUAL_BG_PLAYLIST_ID) {
        return RESOLVED_BG_PLAYLIST_ID;
      }
      return undefined;
    },
    load(id) {
      if (id === RESOLVED_BG_PLAYLIST_ID) {
        const files = scanBgPlaylistFiles();
        return `export const BG_PLAYLIST_FILES = ${JSON.stringify(files)};`;
      }
      return undefined;
    },
    configureServer(server) {
      const watchTarget = fs.existsSync(BG_GLOBAL_DIR)
        ? BG_GLOBAL_DIR
        : path.resolve(__dirname, "public");
      server.watcher.add(watchTarget);

      const invalidateIfPlaylistChanged = (changedPath) => {
        if (!changedPath) return;
        const normalizedChanged = path.resolve(changedPath);
        const normalizedDir = path.resolve(BG_GLOBAL_DIR);
        if (
          normalizedChanged.startsWith(normalizedDir + path.sep) &&
          /\.mp3$/i.test(normalizedChanged)
        ) {
          const mod = server.moduleGraph.getModuleById(
            RESOLVED_BG_PLAYLIST_ID
          );
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
          }
          server.ws.send({ type: "full-reload" });
        }
      };

      server.watcher.on("add", invalidateIfPlaylistChanged);
      server.watcher.on("unlink", invalidateIfPlaylistChanged);
      server.watcher.on("change", invalidateIfPlaylistChanged);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), bgPlaylistManifestPlugin()],
  base: process.env.CF_PAGES ? "/" : "/Khushi-Nagari/",
});
