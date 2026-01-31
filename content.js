(() => {
  const SORT_PARAM = "CAI%3D";
  const BUTTON_ID = "yt-upload-date-sort-btn";

  function isSearchPage() {
    return location.pathname === "/results";
  }

  function isChannelVideosPage() {
    return /\/@[^/]+\/videos/.test(location.pathname) ||
           (/\/@[^/]+/.test(location.pathname) && !location.pathname.includes("/shorts") && !location.pathname.includes("/playlists"));
  }

  function isSortActive() {
    const params = new URLSearchParams(location.search);
    const sp = params.get("sp");
    return sp && sp.includes("CAI");
  }

  function applySortByUploadDate() {
    const url = new URL(location.href);
    url.searchParams.set("sp", SORT_PARAM);
    location.href = url.toString();
  }

  function createButton() {
    if (document.getElementById(BUTTON_ID)) return;

    const btn = document.createElement("button");
    btn.id = BUTTON_ID;
    btn.innerHTML = `
      <svg viewBox="0 0 24 24"><path d="M3 18h6v-2H3v2zm0-5h12v-2H3v2zm0-7v2h18V6H3zm18 14v-3h-3v3h-3l4 4 4-4h-3z"/></svg>
      アップロード日順
    `;

    if (isSortActive()) {
      btn.classList.add("active");
    }

    btn.addEventListener("click", () => {
      applySortByUploadDate();
    });

    return btn;
  }

  function injectButton() {
    if (!isSearchPage() && !isChannelVideosPage()) return;
    if (document.getElementById(BUTTON_ID)) return;

    const btn = createButton();
    if (!btn) return;

    // Search page: insert near the filter chips
    if (isSearchPage()) {
      const tryInsert = () => {
        // Try to find the filter chip bar
        const chipBar =
          document.querySelector("ytd-search-header-renderer") ||
          document.querySelector("#filter-menu") ||
          document.querySelector("ytd-section-list-renderer #header");

        if (chipBar) {
          chipBar.style.display = "flex";
          chipBar.style.alignItems = "center";
          chipBar.appendChild(btn);
          return true;
        }

        // Fallback: insert above search results
        const searchContainer =
          document.querySelector("ytd-search") ||
          document.querySelector("#contents.ytd-section-list-renderer");

        if (searchContainer) {
          searchContainer.parentElement.insertBefore(btn, searchContainer);
          btn.style.margin = "8px 24px";
          return true;
        }
        return false;
      };

      if (!tryInsert()) {
        // Retry if DOM isn't ready yet
        const observer = new MutationObserver(() => {
          if (tryInsert()) observer.disconnect();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(() => observer.disconnect(), 10000);
      }
    }

    // Channel page
    if (isChannelVideosPage()) {
      const tryInsert = () => {
        const tabContent =
          document.querySelector("#tabsContent") ||
          document.querySelector("ytd-feed-filter-chip-bar-renderer") ||
          document.querySelector("#chips-wrapper");

        if (tabContent) {
          tabContent.style.display = "flex";
          tabContent.style.alignItems = "center";
          tabContent.appendChild(btn);
          return true;
        }

        const channelContent =
          document.querySelector("ytd-section-list-renderer") ||
          document.querySelector("#contents");

        if (channelContent) {
          channelContent.parentElement.insertBefore(btn, channelContent);
          btn.style.margin = "8px 24px";
          return true;
        }
        return false;
      };

      if (!tryInsert()) {
        const observer = new MutationObserver(() => {
          if (tryInsert()) observer.disconnect();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(() => observer.disconnect(), 10000);
      }
    }
  }

  // YouTube is an SPA, so we need to watch for navigation
  let lastUrl = location.href;

  function onNavigate() {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      // Remove old button on navigation
      const old = document.getElementById(BUTTON_ID);
      if (old) old.remove();
      // Wait a bit for new page content to load
      setTimeout(injectButton, 1000);
    }
  }

  // Initial injection
  injectButton();

  // Watch for SPA navigation
  const navObserver = new MutationObserver(onNavigate);
  navObserver.observe(document.body, { childList: true, subtree: true });

  // Also listen for yt-navigate-finish (YouTube's custom event)
  window.addEventListener("yt-navigate-finish", () => {
    const old = document.getElementById(BUTTON_ID);
    if (old) old.remove();
    setTimeout(injectButton, 500);
  });
})();
