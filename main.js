const animalInfo = document.getElementById("animal-info");
const btn = document.getElementById("btn");

let cachedAnimals = null;
let isLoading = false;

function setStatus(message) {
  animalInfo.textContent = message;
}

function renderData(data) {
  const htmlString = data
    .map((a) => `<h3>${a.name} is a ${a.species}</h3>`)
    .join("");
  animalInfo.innerHTML = htmlString;
}

async function loadAnimals() {
  if (isLoading) return;
  if (!animalInfo || !btn) return;

  if (cachedAnimals) {
    renderData(cachedAnimals);
    return;
  }

  isLoading = true;
  btn.disabled = true;
  setStatus("Loading...");

  // If this is opened as a local file, XHR/fetch will often be blocked and look like a hang.
  if (window.location.protocol === "file:") {
    setStatus("This demo must be served over http(s). Try a local server (not file://).");
    btn.disabled = false;
    isLoading = false;
    return;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch("animals.json", { signal: controller.signal });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);

    const data = await res.json();
    cachedAnimals = data;
    renderData(data);
  } catch (err) {
    const msg =
      err && typeof err === "object" && "name" in err && err.name === "AbortError"
        ? "Request timed out. Please retry."
        : "Could not load animals.json. Check that the file is being served and accessible.";
    setStatus(msg);
  } finally {
    window.clearTimeout(timeoutId);
    btn.disabled = false;
    isLoading = false;
  }
}

if (btn) {
  btn.addEventListener("click", loadAnimals);
}

