export function attachDialogLightDismissFallback(
  dialog: HTMLDialogElement,
): void {
  if ("closedBy" in HTMLDialogElement.prototype) {
    return;
  }

  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) {
      return;
    }

    const rect = dialog.getBoundingClientRect();
    const isDialogContent =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;

    if (!isDialogContent) {
      dialog.close();
    }
  });
}
