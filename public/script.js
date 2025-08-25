document.addEventListener("DOMContentLoaded", () => {
  // ---------------- Helper Selector ----------------
  const $ = (id) => document.getElementById(id);

  // ---------------- UI Elements ----------------
  const ui = {
    tabFile: $("tabFile"),
    tabUrl: $("tabUrl"),
    fileSection: $("fileSection"),
    urlSection: $("urlSection"),
    imageInput: $("imageInput"),
    chooseFileBtn: $("chooseFileBtn"),
    imageUrl: $("imageUrl"),
    urlError: $("urlError"),
    previewUrlBtn: $("previewUrlBtn"),
    previewBox: $("previewBox"),
    originalImage: $("originalImage"),
    previewImage: $("previewImage"),
    loaderOverlay: $("loaderOverlay"),
    removeBtn: $("removeBtn"),
    downloadLink: $("downloadLink"),
  };

  // State objects to manage content for each tab independently
  let fileAppState = {
    file: null,
    previewSrc: null,
    outputSrc: null,
  };
  let urlAppState = {
    url: null,
    previewSrc: null,
    outputSrc: null,
  };

  let currentActiveState = fileAppState;

  // ---------------- Utility Functions ----------------
  const toggle = (el, cls, state = true) =>
    el.classList[state ? "add" : "remove"](cls);
  const show = (el) => toggle(el, "hidden", false);
  const hide = (el) => toggle(el, "hidden", true);

  // Sets the loading state for the UI
  const setLoader = (loading) => {
    toggle(ui.loaderOverlay, "hidden", !loading);
    toggle(ui.originalImage, "blur-sm", loading);
    ui.removeBtn.textContent = loading ? "Processing..." : "Remove Background";
    ui.removeBtn.disabled = loading;
  };

  // Renders the UI based on the current active state
  const renderUI = () => {
    // Clear previous preview images
    ui.originalImage.src = currentActiveState.previewSrc || "";
    ui.previewImage.src = currentActiveState.outputSrc || "";

    if (currentActiveState.previewSrc) {
      show(ui.previewBox);
      show(ui.removeBtn);
    } else {
      hide(ui.previewBox);
      hide(ui.removeBtn);
    }

    if (currentActiveState.outputSrc) {
      show(ui.downloadLink);
      ui.downloadLink.href = currentActiveState.outputSrc;
    } else {
      hide(ui.downloadLink);
    }

    // Manage button visibility for each tab
    if (currentActiveState === fileAppState) {
      // File Tab
      toggle(ui.chooseFileBtn, "hidden", !!fileAppState.file);
      hide(ui.previewUrlBtn);
      hide(ui.urlError);
    } else {
      // URL Tab
      toggle(ui.previewUrlBtn, "hidden", !!urlAppState.url);
      hide(ui.chooseFileBtn);
    }
  };

  // Switches between tabs and updates the UI state
  const switchTab = (isFileTab) => {
    // Update tab styles
    toggle(ui.tabFile, "border-blue-600", isFileTab);
    toggle(ui.tabFile, "text-blue-600", isFileTab);
    toggle(ui.tabUrl, "border-blue-600", !isFileTab);
    toggle(ui.tabUrl, "text-blue-600", !isFileTab);

    // Toggle sections
    toggle(ui.fileSection, "hidden", !isFileTab);
    toggle(ui.urlSection, "hidden", isFileTab);

    // Set the active state and re-render the UI
    currentActiveState = isFileTab ? fileAppState : urlAppState;
    renderUI();
  };

  // ---------------- Event Listeners ----------------
  ui.tabFile.addEventListener("click", () => switchTab(true));
  ui.tabUrl.addEventListener("click", () => switchTab(false));

  ui.imageInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Clear the URL state when a new file is uploaded
    urlAppState = { url: null, previewSrc: null, outputSrc: null };

    // Update the file state
    fileAppState.file = file;
    fileAppState.previewSrc = URL.createObjectURL(file);
    fileAppState.outputSrc = null;

    // Render the UI for the file tab
    switchTab(true);
  });

  ui.imageUrl.addEventListener("input", () => {
    hide(ui.urlError);
    // Make the Preview URL button visible again when a new URL is pasted
    show(ui.previewUrlBtn);
  });

  ui.previewUrlBtn.addEventListener("click", () => {
    const url = ui.imageUrl.value.trim();
    if (!url) {
      show(ui.urlError);
      return;
    }

    // Clear the file state when a new URL is entered
    fileAppState = { file: null, previewSrc: null, outputSrc: null };

    // Update the URL state
    urlAppState.url = url;
    urlAppState.previewSrc = url;
    urlAppState.outputSrc = null;

    // Render the UI for the URL tab
    switchTab(false);
  });

  ui.removeBtn.addEventListener("click", async () => {
    // Hide the Preview URL button when Remove Background is clicked
    hide(ui.previewUrlBtn);

    // Determine if we're working with a file or a URL
    const isFile = !!fileAppState.file;
    let imageSource;
    if (isFile) {
      imageSource = fileAppState.file;
    } else {
      imageSource = urlAppState.url;
    }

    if (!imageSource) {
      return;
    }

    setLoader(true);

    try {
      const formData = new FormData();
      if (isFile) {
        formData.append("image", fileAppState.file);
      } else {
        formData.append("url", urlAppState.url);
      }

      const res = await fetch("/remove-bg", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Failed to process image");

      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);

      // Update the correct state object with the output
      if (isFile) {
        fileAppState.outputSrc = objectUrl;
      } else {
        urlAppState.outputSrc = objectUrl;
      }

      renderUI();
    } catch (err) {
      console.error("Error: " + err.message);
    } finally {
      setLoader(false);
    }
  });

  // Initialize the UI on page load
  switchTab(true);
});
