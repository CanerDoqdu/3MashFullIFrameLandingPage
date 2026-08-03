const iframe = document.querySelector("iframe");

if (iframe) {
  iframe.addEventListener("load", () => {
    document.documentElement.dataset.iframeLoaded = "true";
  });
}
