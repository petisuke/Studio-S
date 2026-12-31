// Analytics events. Sent only when GA4 (gtag.js) is loaded on the page;
// adding the GA4 tag with the measurement ID to each page head is enough
// to start collecting these. No personal or form data is sent.
const trackEvent = (name, params = {}) => {
  if (typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }
};

document.querySelectorAll("audio").forEach((audio) => {
  audio.addEventListener("play", () => {
    const src = audio.getAttribute("src") || "";
    const sampleName = src.split("/").pop().replace(/\.[^.]+$/, "");
    trackEvent("sample_play", { sample_name: sampleName });
  });
});

document
  .querySelectorAll('a[href*="quote-form"], a[href*="pricing.html"], a[href$="#voice"]')
  .forEach((link) => {
    link.addEventListener("click", () => {
      trackEvent("cta_click", {
        cta_text: link.textContent.trim(),
        cta_href: link.getAttribute("href") || "",
        page_path: window.location.pathname,
      });
    });
  });

const buttons = document.querySelectorAll(".play-button");
const isJapanesePage = document.documentElement.lang === "ja";

buttons.forEach((button) => {
  const playLabel = isJapanesePage
    ? `${button.dataset.sample} のサンプルを再生`
    : `Play ${button.dataset.sample} sample`;
  const stopLabel = isJapanesePage
    ? `${button.dataset.sample} のサンプルを停止`
    : `Stop ${button.dataset.sample} sample`;

  button.setAttribute("aria-label", playLabel);

  button.addEventListener("click", () => {
    const wasPlaying = button.classList.contains("is-playing");

    buttons.forEach((item) => {
      const itemLabel = isJapanesePage
        ? `${item.dataset.sample} のサンプルを再生`
        : `Play ${item.dataset.sample} sample`;

      item.classList.remove("is-playing");
      item.setAttribute("aria-label", itemLabel);
    });

    if (!wasPlaying) {
      button.classList.add("is-playing");
      button.setAttribute("aria-label", stopLabel);
    }
  });
});

const quoteForm = document.querySelector("#quote-form");

if (quoteForm) {
  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(quoteForm);
    const value = (key) => String(formData.get(key) || "").trim();
    const recipient = ["petisuke", ["gmail", "com"].join(".")].join("@");
    const isJapaneseForm = document.documentElement.lang === "ja";
    const subject = isJapaneseForm
      ? "Studio S HPからの見積もり・相談"
      : "Voice Over Inquiry from Studio S Website";
    const lines = isJapaneseForm
      ? [
          "Studio S お見積もり・ご相談",
          "",
          `お名前 / 会社名: ${value("name")}`,
          `メールアドレス: ${value("email")}`,
          `案件種別: ${value("projectType")}`,
          `原稿量 / 動画尺: ${value("scriptLength")}`,
          `希望納期: ${value("deadline")}`,
          `使用用途: ${value("usage")}`,
          `必要な声の人数: ${value("voices")}`,
          `参考動画URL: ${value("reference") || "未記入"}`,
          `希望トーン: ${value("tone") || "未記入"}`,
          `希望納品形式: ${value("format") || "未記入"}`,
          `ご予算感: ${value("budget") || "未記入"}`,
          "",
          "ご相談内容・補足:",
          value("message"),
        ]
      : [
          "Studio S voice over inquiry",
          "",
          `Name / Company: ${value("name")}`,
          `Email: ${value("email")}`,
          `Project type: ${value("projectType")}`,
          `Script length / word count: ${value("scriptLength")}`,
          `Deadline: ${value("deadline")}`,
          `Usage: ${value("usage")}`,
          `Number of voices: ${value("voices")}`,
          `Video reference URL: ${value("reference") || "N/A"}`,
          `Desired tone: ${value("tone") || "N/A"}`,
          `Preferred file format: ${value("format") || "N/A"}`,
          `Budget range: ${value("budget") || "N/A"}`,
          "",
          "Message / notes:",
          value("message"),
        ];

    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    const status = document.querySelector("#form-status");

    if (status) {
      status.textContent = isJapaneseForm
        ? "入力内容を反映したメールを開いています。"
        : "Opening your email app with the prepared inquiry.";
    }

    trackEvent("quote_submit", { page_path: window.location.pathname });

    window.location.href = mailto;
  });
}
