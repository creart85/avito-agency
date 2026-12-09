const tabList = document.querySelector(".prompt-tabs");
const mobileTabs = window.matchMedia("(max-width: 48rem)");

function offerManualCopy(text, status) {
  const selection = window.getSelection();
  if (!selection) {
    status.textContent = "Выделите текст промпта и скопируйте его вручную.";
    return;
  }

  text.focus({ preventScroll: true });
  const range = document.createRange();
  range.selectNodeContents(text);
  selection.removeAllRanges();
  selection.addRange(range);
  status.textContent = "Текст выделен. Скопируйте его вручную.";
}

const prompts = [...tabList.querySelectorAll(".prompt-tab")].map(tab => {
  const panel = document.getElementById(tab.hash.slice(1));
  const button = panel.querySelector(".copy-button");
  const text = panel.querySelector(".prompt-text");
  const status = panel.querySelector(".copy-status");

  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panel.id);
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  panel.tabIndex = 0;

  button.hidden = false;
  button.addEventListener("click", async () => {
    status.textContent = "";
    if (!navigator.clipboard?.writeText) {
      offerManualCopy(text, status);
      return;
    }

    try {
      await navigator.clipboard.writeText(text.textContent);
      status.textContent = "Промпт скопирован";
    } catch {
      offerManualCopy(text, status);
    }
  });

  return { tab, panel, status };
});

let selectedPrompt;

function showPrompt(next, focusTab = false) {
  if (next !== selectedPrompt) {
    if (selectedPrompt) selectedPrompt.status.textContent = "";
    for (const prompt of prompts) {
      const active = prompt === next;
      prompt.tab.setAttribute("aria-selected", String(active));
      prompt.tab.tabIndex = active ? 0 : -1;
      prompt.panel.hidden = !active;
    }
    selectedPrompt = next;
  }
  if (focusTab) next.tab.focus({ preventScroll: true });
}

function showLinkedPrompt() {
  const next = prompts.find(({ tab }) => tab.hash === window.location.hash) ?? prompts[0];
  const activeElement = document.activeElement;
  const focusTab = tabList.contains(activeElement) ||
    (selectedPrompt !== next && selectedPrompt?.panel.contains(activeElement));
  showPrompt(next, focusTab);
}

function activatePrompt(prompt) {
  if (window.location.hash !== prompt.tab.hash) {
    window.history.pushState(null, "", prompt.tab.hash);
  }
  showPrompt(prompt, true);
}

tabList.setAttribute("role", "tablist");
function setOrientation() {
  tabList.setAttribute("aria-orientation", mobileTabs.matches ? "vertical" : "horizontal");
}
setOrientation();
mobileTabs.addEventListener("change", setOrientation);

for (const prompt of prompts) {
  prompt.tab.addEventListener("click", event => {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    activatePrompt(prompt);
  });
}

tabList.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const index = prompts.findIndex(({ tab }) => tab === event.target);
  if (index < 0) return;

  const previous = mobileTabs.matches ? "ArrowUp" : "ArrowLeft";
  const next = mobileTabs.matches ? "ArrowDown" : "ArrowRight";
  let destination;

  switch (event.key) {
    case previous: destination = (index - 1 + prompts.length) % prompts.length; break;
    case next: destination = (index + 1) % prompts.length; break;
    case "Home": destination = 0; break;
    case "End": destination = prompts.length - 1; break;
    case " ": destination = index; break;
    default: return;
  }

  event.preventDefault();
  activatePrompt(prompts[destination]);
});

window.addEventListener("hashchange", showLinkedPrompt);
showLinkedPrompt();
