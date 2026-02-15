document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const searchInput = document.getElementById("searchInput");
  const platformFilter = document.getElementById("platformFilter");
  const problemListContainer = document.getElementById("problemList");
  const messageElement = document.getElementById("message");

  // Storage Keys
  const STORAGE_KEYS = [
    "LEETCODE_TRACKER_KEY",
    "CODEFORCES_TRACKER_KEY",
    "ATCODER_TRACKER_KEY",
  ];

  let allProblems = [];

  // Load all problems from chrome storage
  const loadProblems = async () => {
    messageElement.style.display = "block";
    messageElement.textContent = "Loading problems...";

    try {
      const data = await chrome.storage.sync.get(STORAGE_KEYS);

      let combinedProblems = [];

      STORAGE_KEYS.forEach((key) => {
        if (data[key]) {
          combinedProblems = combinedProblems.concat(data[key]);
        }
      });

      // Sort alphabetically
      allProblems = combinedProblems.sort((a, b) =>
        a.name.localeCompare(b.name)
      );

      filterAndRenderProblems();
    } catch (error) {
      console.error("Error loading problems:", error);
      messageElement.textContent = "Failed to load problems.";
    }
  };

  // Render problems to UI
  const renderProblems = (problems) => {
    problemListContainer.innerHTML = "";

    if (problems.length === 0) {
      messageElement.style.display = "block";
      messageElement.textContent = "No problems found. Go solve some!";
      return;
    }

    messageElement.style.display = "none";

    problems.forEach((problem) => {
      const platformName = problem.key.split("_")[0].toLowerCase();

      const card = document.createElement("div");
      card.className =
        "problem-card bg-slate-800 p-3 rounded-lg border border-slate-700 hover:border-cyan-500 transition-all duration-200";

      card.innerHTML = `
        <div class="flex justify-between items-start">
          <a href="${problem.url}" target="_blank" 
             class="font-semibold text-slate-100 hover:text-cyan-400 transition-colors pr-2">
             ${problem.name}
          </a>
          <span class="platform-badge platform-${platformName}">
            ${platformName}
          </span>
        </div>
        <div class="flex justify-end items-center mt-1">
          <button data-id="${problem.id}" 
                  data-key="${problem.key}" 
                  class="delete-btn text-slate-500 hover:text-red-500 transition-colors text-xs font-semibold">
            DELETE
          </button>
        </div>
      `;

      problemListContainer.appendChild(card);
    });
  };

  // Filter logic
  const filterAndRenderProblems = () => {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedPlatform = platformFilter.value;

    const filtered = allProblems.filter((problem) => {
      const matchesSearch = problem.name
        .toLowerCase()
        .includes(searchTerm);

      const matchesPlatform =
        selectedPlatform === "ALL" || problem.key === selectedPlatform;

      return matchesSearch && matchesPlatform;
    });

    renderProblems(filtered);
  };

  // Delete problem handler
  const handleDeleteProblem = async (event) => {
    if (!event.target.matches(".delete-btn")) return;

    const problemId = event.target.dataset.id;
    const storageKey = event.target.dataset.key;

    try {
      const data = await chrome.storage.sync.get(storageKey);
      const problems = data[storageKey] || [];

      const updatedProblems = problems.filter(
        (problem) => problem.id !== problemId
      );

      await chrome.storage.sync.set({
        [storageKey]: updatedProblems,
      });

      // Refresh UI
      loadProblems();
    } catch (error) {
      console.error("Error deleting problem:", error);
    }
  };

  // Event Listeners
  searchInput.addEventListener("input", filterAndRenderProblems);
  platformFilter.addEventListener("change", filterAndRenderProblems);
  problemListContainer.addEventListener("click", handleDeleteProblem);

  // Initial Load
  loadProblems();
});