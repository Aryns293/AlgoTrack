const LC_Key = "LEETCODE_TRACKER_KEY";
const CF_Key = "CODEFORCES_TRACKER_KEY";
const ATCODER_Key = "ATCODER_TRACKER_KEY";

const getAtcoderProblemName = () => {
  const h2Span = document.querySelector(".h2");
  if (!h2Span) return "";

  let cleanedHTML = h2Span.innerHTML
    .replace(/<a[^>]*>.*?<\/a>/gi, "")
    .replace(/<button[^>]*>.*?<\/button>/gi, "");

  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = cleanedHTML;

  return tempDiv.textContent.trim();
};

function getFromSync(key) {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get(key, (result) => {
      if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
      else resolve(result[key] || []);
    });
  });
}

const getProblemInfo = () => {
  const url = window.location.href;

  const KEY = url.includes("https://leetcode.com/problems/")
    ? LC_Key
    : url.includes("https://atcoder.jp/contests/")
    ? ATCODER_Key
    : CF_Key;

  const problemName =
    KEY === LC_Key
      ? document.getElementsByClassName(
          "no-underline hover:text-blue-s dark:hover:text-dark-blue-s truncate cursor-text whitespace-normal hover:!text-[inherit]"
        )[0]?.innerText
      : KEY === CF_Key
      ? document.querySelector(".problem-statement .title")?.innerText
      : getAtcoderProblemName();

  const id = problemName + KEY;

  return {
    toBeProblem: {
      id,
      name: problemName,
      key: KEY,
      url,
    },
    KEY,
    id,
  };
};

async function addProblemToTracker() {
  const { toBeProblem, KEY, id } = getProblemInfo();
  const currentProblems = await getFromSync(KEY);

  if (currentProblems.some((problem) => problem.id === id)) {
    alert("Problem already exists in AlgoTrack!");
    return;
  }

  const updatedProblems = [...currentProblems, toBeProblem];

  chrome.storage.sync.set({ [KEY]: updatedProblems }, () => {
    alert("Problem added to AlgoTrack!");
  });
}

// ---------- Button Injection ----------

const addButtonToLeetcode = () => {
  const placeHolder = document.getElementsByClassName(
    "relative inline-flex items-center justify-center text-caption px-2 py-1 gap-1 rounded-full bg-fill-secondary cursor-pointer transition-colors hover:bg-fill-primary hover:text-text-primary text-sd-secondary-foreground hover:opacity-80"
  )[0]?.parentElement;

  if (!placeHolder) return;

  const newButton = document.createElement("div");
  newButton.textContent = "Track Problem";

  newButton.classList.add(
    "relative",
    "inline-flex",
    "items-center",
    "justify-center",
    "text-caption",
    "px-2",
    "py-1",
    "gap-1",
    "rounded-full",
    "bg-fill-secondary",
    "cursor-pointer",
    "transition-colors",
    "hover:bg-fill-primary",
    "hover:text-text-primary",
    "text-sd-secondary-foreground",
    "hover:opacity-80",
    "text-red-500",
    "problem-tracker-add-button"
  );

  newButton.addEventListener("click", addProblemToTracker);
  placeHolder.appendChild(newButton);
};

const addButtonToCodeforces = () => {
  const placeHolder =
    document.getElementsByClassName("second-level-menu-list")[0];

  if (!placeHolder) return;

  const newButton = document.createElement("li");
  const linkText = document.createElement("a");

  linkText.textContent = "Track Problem";
  linkText.addEventListener("click", addProblemToTracker);

  newButton.appendChild(linkText);
  placeHolder.appendChild(newButton);
};

const addButtonToAtcoder = () => {
  const problemTitleSpan = document.querySelector(
    "div.col-sm-12 > span.h2"
  );

  if (!problemTitleSpan) return;

  const newButton = document.createElement("button");
  newButton.textContent = "Track Problem";

  newButton.classList.add(
    "problem-tracker-atcoder-button",
    "atcoder-problem-tag-mimic"
  );

  newButton.addEventListener("click", addProblemToTracker);
  problemTitleSpan.appendChild(newButton);
};

// ---------- AtCoder Button Styling ----------

if (!document.getElementById("algoTrack-atcoder-styles")) {
  const style = document.createElement("style");
  style.id = "algoTrack-atcoder-styles";

  style.textContent = `
    .problem-tracker-atcoder-button {
        padding: 5px 12px;
        font-size: 12px;
        border-radius: 2px;
        color: #333;
        background-color: #fff;
        border: 1px solid #d0d0d0;
        font-family: 'Lato', sans-serif;
        cursor: pointer;
    }

    .atcoder-problem-tag-mimic:hover {
        background-color: #f7f7f7;
        border-color: #c0c0c0;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
  `;

  document.head.appendChild(style);
}

// ---------- Platform Detection ----------

function addButton() {
  const url = window.location.href;

  if (url.includes("https://leetcode.com/problems/"))
    addButtonToLeetcode();
  else if (
    url.includes("https://codeforces.com/problemset/problem/") ||
    url.includes("https://codeforces.com/contest/")
  )
    addButtonToCodeforces();
  else if (url.includes("https://atcoder.jp/contests/"))
    addButtonToAtcoder();
}

window.addEventListener("load", addButton);