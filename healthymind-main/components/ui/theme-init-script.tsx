export function ThemeInitScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          (function() {
            try {
              var stored = localStorage.getItem("mindcampus-theme");
              var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
              var theme = stored || (prefersDark ? "dark" : "light");
              if (theme === "dark") document.documentElement.classList.add("dark");
              else document.documentElement.classList.remove("dark");
            } catch (_) {}
          })();
        `,
      }}
    />
  );
}
