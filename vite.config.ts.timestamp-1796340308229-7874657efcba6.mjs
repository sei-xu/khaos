// vite.config.ts
import tailwindcss from "file:///Users/fksr/Systems/seixu/khaos/node_modules/.deno/@tailwindcss+vite@4.3.3/node_modules/@tailwindcss/vite/dist/index.mjs";
import react from "file:///Users/fksr/Systems/seixu/khaos/node_modules/.deno/@vitejs+plugin-react@4.7.0/node_modules/@vitejs/plugin-react/dist/index.js";
import { defineConfig, loadEnv } from "file:///Users/fksr/Systems/seixu/khaos/node_modules/.deno/vite@5.4.21/node_modules/vite/dist/node/index.js";
import mkcert from "file:///Users/fksr/Systems/seixu/khaos/node_modules/.deno/vite-plugin-mkcert@2.1.0/node_modules/vite-plugin-mkcert/dist/index.mjs";
var __vite_injected_original_dirname = "/Users/fksr/Systems/seixu/khaos";
var vite_config_default = defineConfig(({ mode }) => {
  const env = loadEnv(mode, __vite_injected_original_dirname, "");
  const plugins = [react(), tailwindcss()];
  const useHttps = env.VITE_USE_HTTPS !== "false";
  if (useHttps) {
    plugins.push(mkcert());
  }
  return {
    plugins,
    server: {
      https: useHttps,
      port: Number(env.VITE_KHAOS_FRONTEND_PORT) || 5173
    }
  };
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvVXNlcnMvZmtzci9TeXN0ZW1zL3NlaXh1L2toYW9zXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvVXNlcnMvZmtzci9TeXN0ZW1zL3NlaXh1L2toYW9zL3ZpdGUuY29uZmlnLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9Vc2Vycy9ma3NyL1N5c3RlbXMvc2VpeHUva2hhb3Mvdml0ZS5jb25maWcudHNcIjtpbXBvcnQgdGFpbHdpbmRjc3MgZnJvbSAnQHRhaWx3aW5kY3NzL3ZpdGUnO1xuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0JztcbmltcG9ydCB7IGRlZmluZUNvbmZpZywgbG9hZEVudiB9IGZyb20gJ3ZpdGUnO1xuaW1wb3J0IG1rY2VydCBmcm9tICd2aXRlLXBsdWdpbi1ta2NlcnQnO1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoKHsgbW9kZSB9KSA9PiB7XG4gIGNvbnN0IGVudiA9IGxvYWRFbnYobW9kZSwgaW1wb3J0Lm1ldGEuZGlybmFtZSwgJycpO1xuXG4gIGNvbnN0IHBsdWdpbnMgPSBbcmVhY3QoKSwgdGFpbHdpbmRjc3MoKV07XG5cbiAgY29uc3QgdXNlSHR0cHMgPSBlbnYuVklURV9VU0VfSFRUUFMgIT09ICdmYWxzZSc7XG5cbiAgaWYgKHVzZUh0dHBzKSB7XG4gICAgcGx1Z2lucy5wdXNoKG1rY2VydCgpKTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcGx1Z2lucyxcbiAgICBzZXJ2ZXI6IHtcbiAgICAgIGh0dHBzOiB1c2VIdHRwcyxcbiAgICAgIHBvcnQ6IE51bWJlcihlbnYuVklURV9LSEFPU19GUk9OVEVORF9QT1JUKSB8fCA1MTczLFxuICAgIH0sXG4gIH07XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBK1EsT0FBTyxpQkFBaUI7QUFDdlMsT0FBTyxXQUFXO0FBQ2xCLFNBQVMsY0FBYyxlQUFlO0FBQ3RDLE9BQU8sWUFBWTtBQUhuQixJQUFNLG1DQUFtQztBQUt6QyxJQUFPLHNCQUFRLGFBQWEsQ0FBQyxFQUFFLEtBQUssTUFBTTtBQUN4QyxRQUFNLE1BQU0sUUFBUSxNQUFNLGtDQUFxQixFQUFFO0FBRWpELFFBQU0sVUFBVSxDQUFDLE1BQU0sR0FBRyxZQUFZLENBQUM7QUFFdkMsUUFBTSxXQUFXLElBQUksbUJBQW1CO0FBRXhDLE1BQUksVUFBVTtBQUNaLFlBQVEsS0FBSyxPQUFPLENBQUM7QUFBQSxFQUN2QjtBQUVBLFNBQU87QUFBQSxJQUNMO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxNQUFNLE9BQU8sSUFBSSx3QkFBd0IsS0FBSztBQUFBLElBQ2hEO0FBQUEsRUFDRjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
