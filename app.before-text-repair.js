const chat = document.querySelector("#chat");
const quickReplies = document.querySelector("#quickReplies");
const statusLine = document.querySelector("#status");

let isBusy = false;
let openedDrafts = new Set();
let openedWishes = new Set();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const scrollToBottom = () => {
  chat.scrollTop = chat.scrollHeight;
};

const setStatus = (text) => {
  statusLine.textContent = text;
};

const addMessage = (text, type = "incoming") => {
  const row = document.createElement("div");
  row.className = `message-row ${type}`;

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  row.appendChild(bubble);
  chat.appendChild(row);
  scrollToBottom();
};

const showTyping = async (duration = 900) => {
  setStatus("Ð¿ÐµÑ‡Ð°Ñ‚Ð°ÐµÑ‚...");

  const row = document.createElement("div");
  row.className = "typing-row";
  row.innerHTML = `
    <div class="typing-bubble" aria-label="ÐŸÐµÑ‡Ð°Ñ‚Ð°ÐµÑ‚">
      <span></span><span></span><span></span>
    </div>
  `;

  chat.appendChild(row);
  scrollToBottom();
  await sleep(duration);
  row.remove();
  setStatus("Ð² ÑÐµÑ‚Ð¸");
};

const sendSequence = async (messages, delay = 760) => {
  for (const message of messages) {
    await showTyping(Math.min(1300, Math.max(560, message.length * 28)));
    addMessage(message);
    await sleep(delay);
  }
};

const clearReplies = () => {
  quickReplies.innerHTML = "";
};

const ask = (options) =>
  new Promise((resolve) => {
    clearReplies();

    options.forEach((option) => {
      const button = document.createElement("button");
      button.className = "reply-button";
      button.type = "button";
      button.textContent = option.label;
      button.addEventListener("click", () => {
        if (isBusy) return;
        clearReplies();
        addMessage(option.label, "outgoing");
        resolve(option.value ?? option.label);
      });
      quickReplies.appendChild(button);
    });

    scrollToBottom();
  });

const createMemoryCard = ({ title, cover, text, button = "Ð¾Ñ‚ÐºÑ€Ñ‹Ñ‚ÑŒ" }) =>
  new Promise((resolve) => {
    const isGallery = title.toLowerCase().includes("Ð³Ð°Ð»ÐµÑ€Ðµ") || button.toLowerCase().includes("Ð³Ð°Ð»ÐµÑ€Ðµ");

    if (isGallery) {
      const card = document.createElement("article");
      card.className = "photo-gallery-message";
      card.innerHTML = `
        <p class="card-title">${title}</p>
        <p class="card-text">Ð¯ ÐÐ• ÐŸÐ•Ð Ð•Ð¡Ð¢ÐÐÐ£ ÐœÐžÐœÐ•ÐÐ¢Ð« Ð˜Ð¡ÐšÐÐ¢Ð¬ Ð¢ÐÐšÐ˜Ð•. Ð±Ð¾ÑˆÐµ Ñ Ð¿ÐµÑ€ÐµÑ‡Ñ‚Ð°Ð»Ð° Ð½ÐµÐºÐ¾Ñ‚Ð¾Ñ€Ñ‹Ðµ Ð¼Ð¾Ð¼ÐµÐ½Ñ‚Ñ‹ Ð½Ð°ÑˆÐµÐ¹ Ð¿ÐµÑ€ÐµÐ¿Ð¸ÑÐºÐ¸, Ñ Ñ‰Ð°Ñ Ñ€Ð°ÑÐ¿Ð»Ð°Ñ‡ÑƒÑÑŒ Ð¾Ñ‚ Ð¼Ð¸Ð»Ð¾Ñ‚Ñ‹</p>
        <figure class="photo-message">
          <img src="./assets/gallery-1.jpg?v=3" alt="Ð¡ÐºÑ€Ð¸Ð½ÑˆÐ¾Ñ‚ Ð¿ÐµÑ€ÐµÐ¿Ð¸ÑÐºÐ¸ 1" loading="eager">
          <figcaption>1/3</figcaption>
        </figure>
        <figure class="photo-message">
          <img src="./assets/gallery-2.jpg?v=3" alt="Ð¡ÐºÑ€Ð¸Ð½ÑˆÐ¾Ñ‚ Ð¿ÐµÑ€ÐµÐ¿Ð¸ÑÐºÐ¸ 2" loading="eager">
          <figcaption>2/3</figcaption>
        </figure>
        <figure class="photo-message">
          <img src="./assets/gallery-3.jpg?v=3" alt="Ð¡ÐºÑ€Ð¸Ð½ÑˆÐ¾Ñ‚ Ð¿ÐµÑ€ÐµÐ¿Ð¸ÑÐºÐ¸ 3" loading="eager">
          <figcaption>3/3</figcaption>
        </figure>
        <button type="button">Ð´Ð°Ð»ÑŒÑˆÐµ</button>
      `;

      card.querySelectorAll("img").forEach((image) => {
        image.addEventListener("error", () => {
          image.replaceWith(document.createTextNode("ÐºÐ°Ñ€Ñ‚Ð¸Ð½ÐºÐ° Ð½Ðµ Ð·Ð°Ð³Ñ€ÑƒÐ·Ð¸Ð»Ð°ÑÑŒ, Ð¿Ñ€Ð¾Ð²ÐµÑ€ÑŒ Ð¿Ð°Ð¿ÐºÑƒ assets"));
        });
      });

      card.querySelector("button").addEventListener("click", () => {
        resolve();
      });

      chat.appendChild(card);
      scrollToBottom();
      return;
    }

    const card = document.createElement("article");
    card.className = "memory-card";
    card.innerHTML = `
      <p class="card-title">${title}</p>
      <div class="memory-cover">${cover}</div>
      <p class="card-text">Ð½Ð°Ð¶Ð¼Ð¸, ÐµÑÐ»Ð¸ Ñ…Ð¾Ñ‡ÐµÑˆÑŒ Ð¾Ñ‚ÐºÑ€Ñ‹Ñ‚ÑŒ</p>
      <button type="button">${button}</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      card.innerHTML = `
        <p class="card-title">${title}</p>
        <p class="card-text">${text}</p>
        <button type="button">Ð·Ð°ÐºÑ€Ñ‹Ñ‚ÑŒ</button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        resolve();
      });
      scrollToBottom();
    });

    chat.appendChild(card);
    scrollToBottom();
  });

const createRevealMessage = ({ title, duration, buttonLabel = "Ð¾Ñ‚ÐºÑ€Ñ‹Ñ‚ÑŒ", text }) =>
  new Promise((resolve) => {
    const card = document.createElement("article");
    card.className = "voice-card";

    const heights = [14, 24, 18, 30, 20, 27, 16, 25, 32, 18, 26, 14, 22, 28];
    card.innerHTML = `
      <button class="play" type="button" aria-label="${buttonLabel}">â–¶</button>
      <div>
        <div class="wave" aria-hidden="true">
          ${heights.map((height) => `<span style="--h:${height}px"></span>`).join("")}
        </div>
        <span class="card-title">${title}</span>
      </div>
      <span class="voice-time">${duration || ""}</span>
    `;

    const playButton = card.querySelector(".play");
    playButton.addEventListener(
      "click",
      () => {
        card.classList.add("opened");
        card.innerHTML = `
          <p class="card-title">${title}</p>
          <p class="card-text">${text}</p>
          <button type="button">Ð´Ð°Ð»ÑŒÑˆÐµ</button>
        `;
        card.querySelector("button").addEventListener("click", () => {
          scrollToBottom();
          resolve();
        });
        scrollToBottom();
      },
      { once: true },
    );

    chat.appendChild(card);
    scrollToBottom();
  });

const createUnlockCard = ({ title, items, onComplete }) => {
  const card = document.createElement("article");
  card.className = "choice-card";
  card.innerHTML = `<p class="card-title">${title}</p><p class="card-text">Ð¾Ñ‚ÐºÑ€Ð¾Ð¹ Ð²ÑÐµ, ÐºÐ¸Ñ</p>`;

  items.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = item.label;
    button.addEventListener("click", () => {
      button.disabled = true;
      button.textContent = "Ð¿Ñ€Ð¾Ñ‡Ð¸Ñ‚Ð°Ð½Ð¾";
      const paragraph = document.createElement("p");
      paragraph.className = "card-text";
      paragraph.textContent = item.text;
      card.insertBefore(paragraph, button.nextSibling);
      item.opened.add(item.label);
      scrollToBottom();

      if (item.opened.size === items.length) {
        onComplete();
      }
    });
    card.appendChild(button);
  });

  chat.appendChild(card);
  scrollToBottom();
};

const createFinalCard = () => {
  const card = document.createElement("article");
  card.className = "final-card";
  card.innerHTML = `
    <p class="card-title">Ð¼Ð°Ð»ÐµÐ½ÑŒÐºÐ¸Ð¹ Ñ„Ð¸Ð½Ð°Ð»</p>
    <h2>Ð¡ Ð´Ð½ÐµÐ¼ Ñ€Ð¾Ð¶Ð´ÐµÐ½Ð¸Ñ, ÐºÐ¸ÑÐ¾Ð½ÑŒÐºÐ°</h2>
    <p class="card-text">
      Ð¡Ð¿Ð°ÑÐ¸Ð±Ð¾, Ñ‡Ñ‚Ð¾ Ñ‚Ñ‹ ÐµÑÑ‚ÑŒ.<br>
      Ð¡Ð¿Ð°ÑÐ¸Ð±Ð¾, Ñ‡Ñ‚Ð¾ Ñ‚Ñ‹ Ð¸Ð¼ÐµÐ½Ð½Ð¾ Ñ‚Ñ‹.<br>
      Ð¯ Ð¾Ñ‡ÐµÐ½ÑŒ Ñ‚ÐµÐ±Ñ Ð»ÑŽÐ±Ð»ÑŽ.
    </p>
    <p class="card-text">ÑÑ‚Ð¾ Ð¼ÐµÑÑ‚Ð¾ Ð²ÑÐµÐ³Ð´Ð° Ð¼Ð¾Ð¶Ð½Ð¾ Ð¾Ñ‚ÐºÑ€Ñ‹Ñ‚ÑŒ ÑÐ½Ð¾Ð²Ð°, Ð¾Ð½Ð¾ Ñ‚Ð¾Ð»ÑŒÐºÐ¾ Ð´Ð»Ñ Ñ‚ÐµÐ±Ñ </p>
    <div class="final-actions">
      <button type="button" data-action="restart">Ð¿ÐµÑ€ÐµÑ‡Ð¸Ñ‚Ð°Ñ‚ÑŒ Ñ Ð½Ð°Ñ‡Ð°Ð»Ð°</button>
      <button type="button" data-action="kiss">Ñ†ÐµÐ¼Ð½ÑƒÑ‚ÑŒ Ð² Ð¾Ñ‚Ð²ÐµÑ‚</button>
    </div>
  `;

  card.querySelector('[data-action="restart"]').addEventListener("click", () => {
    window.location.reload();
  });

  card.querySelector('[data-action="kiss"]').addEventListener("click", async () => {
    addMessage("Ñ†ÐµÐ¼ Ñ†ÐµÐ¼", "outgoing");
    await sendSequence(["ÑƒÑ€Ð°Ð°Ð°", "Ñ†ÐµÐ¼ Ñ†ÐµÐ¼ Ð¼Ð¾Ñ ÐºÐ¸ÑÐ°Ð°Ð°"]);
  });

  chat.appendChild(card);
  scrollToBottom();
};

const run = async () => {
  isBusy = true;
  await sleep(900);
  await sendSequence(["ÐŸÑ€Ð¸Ð²ÐµÐµ, ÐºÐ¸ÑÐ¾Ð½ÑŒÐºÐ°, ÐºÐ°Ðº Ñƒ Ñ‚ÐµÐ±Ñ Ð´ÐµÐ»Ð°?"], 300);
  isBusy = false;

  const hello = await ask([
    { label: "Ð‘Ñ€Ð¸Ð±ÐµÑ‚, Ñ…Ð¾Ñ€Ð¾ÑˆÐ¾", value: "soft" },
    { label: "ÐŸÐ Ð˜Ð’Ð• Ð›Ð®Ð‘Ð˜ÐœÐÐ¯, Ð²ÑÐ¾ Ñ…Ñ€Ð°ÑˆÐ¾", value: "loud" },
  ]);

  isBusy = true;
  if (hello === "loud") {
    await sendSequence(["Ð¼Ð¾Ñ  Ñ‚Ñ‹ Ð±ÑƒÑÐ¸Ð½ÐºÐ°"]);
  }
  await sendSequence(["Ñ‚Ñ‹ Ð¼Ð¸Ð»Ð°Ñ Ð¾Ñ‡ÐµÐ½ÑŒ", "Ñ ÑÐ¾ÑÐºÑƒÑ‡Ð¸Ð»Ð°ÑÑŒ"]);
  isBusy = false;

  const miss = await ask([
    { label: "Ñ Ñ‚Ð¾ÑˆÐµ", value: "too" },
    { label: "Ñ†ÐµÐ¼ Ñ†ÐµÐ¼", value: "kiss" },
  ]);

  isBusy = true;
  await sendSequence(miss === "too" ? ["Ð° Ñ ÑÐ¸Ð»ÑŒÐ½ÐµÐµ Ð±ÐµÐ±ÐµÐ±Ðµ"] : ["Ñ†ÐµÐ¼ Ñ†ÐµÐ¼ Ñ†ÐµÐ¼ Ñ†ÐµÐ¼ Ñ†ÐµÐ¼"]);
  await sendSequence(["Ð»Ð°Ð´Ð½Ð¾, Ðº ÑÑƒÑ‚Ð¸", "Ñ ÑÐ´ÐµÐ»Ð°Ð»Ð° Ñ‚ÐµÐ±Ðµ Ð¿Ð¾Ð´Ð°Ñ€Ð¾Ðº", "Ð»Ð¾Ð», Ð¿Ð¾Ñ‡ÐµÐ¼Ñƒ ÑÑ‚Ð¾ Ñ‚Ð°Ðº ÑÐ¼ÐµÑˆÐ½Ð¾ Ð·Ð²ÑƒÑ‡Ð¸Ñ‚"]);
  isBusy = false;

  const gift = await ask([
    { label: "Ð¸ ÑˆÑ‚Ð¾ Ñ‚Ð°Ð¼", value: "what" },
    { label: "Ð³Ð¾Ð²Ð¾Ñ€Ð¸ ÑƒÐ¶Ðµ, Ð¼Ð½Ðµ ÑÑ‚Ñ€Ð°ÑˆÐ½Ð¾", value: "scared" },
    { label: "ÑÐ¿Ð°ÑÐ¸Ð±Ð¾ Ñ…Ð¾Ñ€Ð¾ÑˆÐ¾", value: "thanks" },
  ]);

  isBusy = true;
  const giftReplies = {
    what: ["Ñ‰Ð°Ñ Ð¿Ð¾ÐºÐ°Ð¶Ñƒ", "Ñ‚Ð¾Ð»ÑŒÐºÐ¾ Ð½Ðµ Ñ‚Ð¾Ñ€Ð¾Ð¿Ð¸ Ð¼ÐµÐ½Ñ, Ñ ÑÑÑƒÑÑŒ"],
    scared: ["Ð½Ðµ ÑÑÑ‹ Ð¼Ð°Ñ€ÑƒÑÑ, Ñ Ñ‚Ð¾Ð¶Ðµ ÑÑÑƒÑÑ", "Ñ…Ð¾Ñ‚Ñ Ñ ÑÐ°Ð¼Ð° Ð±Ð¾ÑŽÑÑŒ", "Ð½Ð¾ Ð² Ñ…Ð¾Ñ€Ð¾ÑˆÐµÐ¼ ÑÐ¼Ñ‹ÑÐ»Ðµ"],
    thanks: ["Ñ†ÐµÐ¼", "Ð¿Ð¾Ð¶Ð°Ð»ÑƒÐ¹ÑÑ‚Ð° Ñ…Ð¾Ñ€Ð¾ÑˆÐ¾", " Ð¸ Ñ‚Ð°Ðº"],
  };
  await sendSequence(giftReplies[gift]);
  await sendSequence([
    "Ñ‡ÐµÑÑ‚Ð½Ð¾, Ñ Ð½Ðµ Ð¾ÑÐ¾Ð±Ð¾ Ð¿Ð¾Ð½Ð¸Ð¼Ð°ÑŽ ÑÐ¼Ñ‹ÑÐ» Ñ‚Ð¾Ð³Ð¾, Ñ‡Ñ‚Ð¾ Ñ Ð´ÐµÐ»Ð°ÑŽ, Ð½Ð¾ Ñ Ñ…Ð¾Ñ‡Ñƒ Ñ‚ÐµÐ±Ðµ Ð´Ð°Ñ‚ÑŒ Ð²ÑÐµ, Ñ‡Ñ‚Ð¾ Ñƒ Ð¼ÐµÐ½Ñ ÐµÑÑ‚ÑŒ..",
    "Ð½Ñƒ ÐºÐ¾Ñ€Ð¾Ñ‡Ðµ",
    "ÑÑ‚Ð¾ Ð¿Ð¾Ñ…Ð¾Ð¶Ðµ Ð½Ð° Ð¿ÐµÑ€ÐµÐ¿Ð¸ÑÐºÑƒ, Ð½Ðµ Ñ‚Ð°Ðº Ð»Ð¸?",
    "Ð½Ð¾ ÑÑ‚Ð¾ Ð½Ðµ ÑÐ¾Ð²ÑÐµÐ¼ Ð¾Ð½Ð°",
  ]);
  isBusy = false;

  const meaning = await ask([
    { label: "Ð¸ Ñ‡Ñ‚Ð¾ Ð¶Ðµ ÑÑ‚Ð¾ Ñ‚Ð¾Ð³Ð´Ð°?", value: "place" },
    { label: "Ñ‚Ñ‹ Ð´Ñ€Ð°Ð¼Ð°Ñ‚Ð¸Ð·Ð¸Ñ€ÑƒÐµÑˆ", value: "drama" },
    { label: "Ñ…Ð¾Ñ€Ð¾ÑˆÐ¾?", value: "ok" },
  ]);

  isBusy = true;
  const meaningReplies = {
    place: ["ÑÑ‚Ð¾ Ð¿Ñ€Ð¾ÑÑ‚Ð¾ Ð¼ÐµÑÑ‚Ð¾ Ð³Ð´Ðµ Ñ Ñ Ñ‚Ð¾Ð±Ð¾Ð¹ Ð±Ð¾Ð»Ñ‚Ð°ÑŽ. ÐšÐ°Ðº Ð¾Ð±Ñ‹Ñ‡Ð½Ð¾, Ð½Ð¾ Ð¼ÐµÐ´Ð»ÐµÐ½Ð½ÐµÐµ"],
    drama: [
      "Ð±Ð»Ð¸Ð½ ÐºÐ¸Ñ Ð½ÐµÑ‚, Ñ Ð¿Ñ‹Ñ‚Ð°ÑŽÑÑŒ Ð¿Ð¸ÑÐ°Ñ‚ÑŒ ÐºÑ€Ð°ÑÐ¸Ð²Ð¾ Ð½Ð¾ Ñƒ Ð¼ÐµÐ½Ñ Ð¿Ð»Ð¾Ñ…Ð¾ Ð²Ñ‹Ñ…Ð¾Ð´Ð¸Ñ‚.",
      "Ñ Ð¿Ñ‹Ñ‚Ð°Ð»Ð°ÑÑŒ ÑÐ¾Ð·Ð´Ð°Ñ‚ÑŒ Ð¿Ð¾Ð´Ð°Ñ€Ð¾Ðº, ÐºÐ¾Ñ‚Ð¾Ñ€Ñ‹Ð¹ Ñ‚ÐµÐ±Ðµ Ð·Ð°Ð¿Ð¾Ð¼Ð½Ð¸Ñ‚ÑÑ.",
      "Ñ Ð¿Ñ‹Ñ‚Ð°Ð»Ð°ÑÑŒ ÑÐ¾Ð·Ð´Ð°Ñ‚ÑŒ ÑÐ¼Ð¾Ñ†Ð¸Ð¸, Ð¿Ð¾ÑÐ¼Ð¾Ñ‚Ñ€Ð¸Ð¼ Ð¿Ð¾Ð»ÑƒÑ‡Ð¸Ñ‚ÑÑ Ð»Ð¸...",
    ],
    ok: [
      "ÐºÐ»ÑÐ½ÑƒÑÑŒ Ñ‚Ñ‹ Ð¼Ð¸Ð»Ð°Ñ Ð¾Ñ‡ÐµÐ½ÑŒ.",
      "Ñ Ð¿Ñ‹Ñ‚Ð°Ð»Ð°ÑÑŒ ÑÐ¾Ð·Ð´Ð°Ñ‚ÑŒ Ð¿Ð¾Ð´Ð°Ñ€Ð¾Ðº, ÐºÐ¾Ñ‚Ð¾Ñ€Ñ‹Ð¹ Ñ‚ÐµÐ±Ðµ Ð·Ð°Ð¿Ð¾Ð¼Ð½Ð¸Ñ‚ÑÑ.",
      "Ñ Ð¿Ñ‹Ñ‚Ð°Ð»Ð°ÑÑŒ ÑÐ¾Ð·Ð´Ð°Ñ‚ÑŒ ÑÐ¼Ð¾Ñ†Ð¸Ð¸, Ð¿Ð¾ÑÐ¼Ð¾Ñ‚Ñ€Ð¸Ð¼ Ð¿Ð¾Ð»ÑƒÑ‡Ð¸Ñ‚ÑÑ Ð»Ð¸.",
    ],
  };
  await sendSequence(meaningReplies[meaning]);
  await sendSequence([
    "ÐºÐ¾Ñ€Ð¾Ñ‡Ðµ",
    "Ñ‚ÑƒÑ‚ ÐµÑÑ‚ÑŒ ÑˆÑ‚ÑƒÐºÐ¸",
    "Ð²ÑÑÐºÐ¸Ðµ ÑÐ»Ð¾Ð²Ð° Ñ‚Ð°Ð¼, ÐºÐ°Ñ€Ñ‚Ð¸Ð½ÐºÐ¸",
    "Ð¸, Ð²Ð¾Ð·Ð¼Ð¾Ð¶Ð½Ð¾, Ñ Ð±ÑƒÐ´Ñƒ Ð½ÐµÐ¼Ð½Ð¾Ð³Ð¾ Ð¿Ð¾Ð·Ð¾Ñ€Ð¸Ñ‚ÑŒÑÑ",
    "Ð½Ð¾ Ñ‚ÐµÐ±Ðµ Ð¼Ð¾Ð¶Ð½Ð¾",
  ]);

  await sendSequence([
    "Ð½Ð°Ñ‡Ð½ÐµÐ¼ Ñ Ð¿Ñ€Ð¾ÑÑ‚Ð¾Ð³Ð¾",
    "Ñ Ñ‚ÑƒÑ‚ Ð½Ð°ÑˆÐ»Ð° ÐºÐ¾Ðµ Ñ‡Ñ‚Ð¾, Ñ‡Ñ‚Ð¾ Ð¼Ð½Ðµ Ñ…Ð¾Ñ‚ÐµÐ»Ð¾ÑÑŒ Ñ‚ÐµÐ±Ðµ Ð¿Ð¾ÐºÐ°Ð·Ð°Ñ‚ÑŒ",
  ]);

  await createMemoryCard({
    title: "ÑÑ‚Ð¸Ñ…, ÐºÐ¾Ñ‚Ð¾Ñ€Ñ‹Ð¹ Ñ Ð½Ð°Ð¿Ð¸ÑÐ°Ð»Ð° Ñ‚ÐµÐ±Ðµ",
    cover: "Ñ‡ÐµÑÑ‚Ð½Ð¾ ÑÑ‚Ð¾ Ð±Ñ‹Ð»Ð¾ Ð´Ð°Ð²Ð½Ð¾, Ð½Ð¾ Ñ Ñ…Ð¾Ñ‡Ñƒ Ð¿Ð¾ÐºÐ°Ð·Ð°Ñ‚ÑŒ Ð¸Ð¼ÐµÐ½Ð½Ð¾ ÑÐµÐ¹Ñ‡Ð°Ñ",
    text:
      "ÐÐµ Ð·Ð½Ð°ÑŽ, ÐºÐ°Ðº ÑÑ‚Ð¾ Ð½Ð°Ð·Ð²Ð°Ñ‚ÑŒ <br> Ð˜ ÑÐ»Ð¾Ð² Ð¿Ð¾Ð´Ñ…Ð¾Ð´ÑÑ‰Ð¸Ñ… Ð½Ðµ Ð·Ð½Ð°ÑŽ. <br>ÐÐ¾ Ð¿Ð¾Ñ‡ÐµÐ¼Ñƒ-Ñ‚Ð¾ ÐºÐ°Ð¶Ð´Ñ‹Ð¹ Ñ€Ð°Ð· <br> Ðž ÐºÐ¾Ð¼-Ñ‚Ð¾ Ð¾Ð´Ð½Ð¾Ð¼ Ð²ÑÐ¿Ð¾Ð¼Ð¸Ð½Ð°ÑŽ ",
  });

  

  await sendSequence([
    "Ñ Ñ‡Ð°ÑÑ‚Ð¾ Ð´ÑƒÐ¼Ð°ÑŽ, Ñ‡Ñ‚Ð¾ ÑÐ°Ð¼Ñ‹Ðµ Ð²Ð°Ð¶Ð½Ñ‹Ðµ Ð²ÐµÑ‰Ð¸ ÑÐ»Ð¾Ð¶Ð½Ð¾ ÑÐºÐ°Ð·Ð°Ñ‚ÑŒ Ð½Ð¾Ñ€Ð¼Ð°Ð»ÑŒÐ½Ð¾",
    "Ð½Ð°Ñ‡Ð¸Ð½Ð°ÐµÑˆÑŒ ÐºÑ€Ð°ÑÐ¸Ð²Ð¾",
    "Ð° Ð¿Ð¾Ð»ÑƒÑ‡Ð°ÐµÑ‚ÑÑ Ñ‚Ð¾ Ñ‡Ñ‚Ð¾ Ð¿Ð¾Ð»ÑƒÑ‡Ð°ÐµÑ‚ÑÑ, Ð½Ðµ Ð¸Ð´ÐµÐ°Ð»ÑŒÐ½Ð¾ Ð½Ð¾ Ð²ÑÐµ Ð¶Ðµ",
    "Ð½Ð¾, Ð²Ð¾Ð·Ð¼Ð¾Ð¶Ð½Ð¾, ÑÑ‚Ð¾ Ð´Ð°Ð¶Ðµ Ñ‡ÐµÑÑ‚Ð½ÐµÐµ",
    "Ñ Ñ…Ð¾Ñ‚ÐµÐ»Ð° Ð·Ð°Ð¿Ð¸ÑÐ°Ñ‚ÑŒ Ð³Ð¾Ð»Ð¾ÑÐ¾Ð²Ð¾Ðµ",
    "Ð½Ð¾ Ð¿Ð¾Ñ‚Ð¾Ð¼ Ð¿Ð¾Ð½ÑÐ»Ð°, Ñ‡Ñ‚Ð¾ Ð±ÑƒÐ´Ñƒ ÑÑ‚ÐµÑÐ½ÑÑ‚ÑŒÑÑ",
    "Ð¿Ð¾ÑÑ‚Ð¾Ð¼Ñƒ Ð²Ð¾Ñ‚ Ñ‚ÐµÐ±Ðµ Ð³Ð¾Ð»Ð¾ÑÐ¾Ð²Ð¾Ðµ Ð±ÐµÐ· Ð³Ð¾Ð»Ð¾ÑÐ°",
    "Ð¾Ð½Ð¾ Ð²ÑÑ‘ Ñ€Ð°Ð²Ð½Ð¾ Ð·Ð²ÑƒÑ‡Ð¸Ñ‚ Ð¼Ð½Ð¾Ð¹",
  ]);

  await createRevealMessage({
    title: "Ñ‚Ð¸Ñ…Ð¾Ðµ Ð³Ð¾Ð»Ð¾ÑÐ¾Ð²Ð¾Ðµ",
    duration: "0:38",
    text:
      "Ñ ÑÐ¾ÑÐºÑƒÑ‡Ð¸Ð»Ð°ÑÑŒ. Ð¿Ñ€Ð¾ÑÑ‚Ð¾ Ð¾Ñ‡ÐµÐ½ÑŒ.<br>Ð¸ Ð¼Ð½Ðµ Ñ…Ð¾Ñ‚ÐµÐ»Ð¾ÑÑŒ, Ñ‡Ñ‚Ð¾Ð±Ñ‹ Ñ‚Ñ‹ Ð¾Ñ‚ÐºÑ€Ñ‹Ð»Ð° ÑÑ‚Ð¾ Ð¼ÐµÑÑ‚Ð¾<br>Ð¸ Ð¿Ð¾Ñ‡ÑƒÐ²ÑÑ‚Ð²Ð¾Ð²Ð°Ð»Ð°, Ñ‡Ñ‚Ð¾ Ñ Ñ€ÑÐ´Ð¾Ð¼.<br>Ð´Ð°Ð¶Ðµ ÐµÑÐ»Ð¸ Ñ Ð½Ðµ Ñ€ÑÐ´Ð¾Ð¼ Ñ„Ð¸Ð·Ð¸Ñ‡ÐµÑÐºÐ¸.<br>Ñ Ñ‚ÑƒÑ‚. Ñ Ñ Ñ‚Ð¾Ð±Ð¾Ð¹. Ñ†ÐµÐ¼.",
  });
  await sendSequence(["ÑƒÑ… ÐµÐ¿Ð°Ñ‚ÑŒ", "Ñ Ð²Ñ‹Ð¶Ð¸Ð»Ð° Ð¿Ð¾ÑÐ»Ðµ ÑÐ¾Ð±ÑÑ‚Ð²ÐµÐ½Ð½Ñ‹Ñ… ÑÐ»Ð¾Ð²", "ÑÑ‚Ð¾ ÑƒÐ¶Ðµ ÑƒÑÐ¿ÐµÑ…, Ð¿Ð¸ÑÐ´Ð° Ñ ÐºÑ€ÑƒÑ‚Ð°Ñ"]);
  isBusy = false;

  const voiceReply = await ask([
    { label: "Ñ Ð±ÑƒÐ´Ñƒ Ð¿ÐµÑ€ÐµÑÐ¼Ð°Ñ‚Ñ€Ð¸Ð²Ð°Ñ‚ÑŒ", value: "again" },
    { label: "ÐºÐ¾Ñ‹Ðµ Ñ‚Ñ‹ ÑˆÑ‚Ð¾ Ñ‚Ð²Ð¾Ñ€Ð¸Ñˆ", value: "love" },
    { label: "Ñ‚Ñ‹ Ð´ÑƒÑ€Ð¾Ñ‡ÐºÐ°", value: "silly" },
  ]);

  isBusy = true;
  const voiceReplies = {
    again: ["ÑÐºÐ¾Ð»ÑŒÐºÐ¾ Ñ…Ð¾Ñ‡ÐµÑˆÑŒ ÐºÐ¸ÑÐ°", "ÑÑ‚Ð¾ Ð²ÑÐµ Ñ‚ÐµÐ¿ÐµÑ€ÑŒ Ð¶Ð¸Ð²ÐµÑ‚ Ñ‚ÑƒÑ‚"],
    love: ["Ð‘Ð›Ð˜Ð ÐœÐÐ• Ð¡ÐœÐ•Ð¨ÐÐž Ð˜ Ð¡Ð¢Ð ÐÐ¨ÐÐž", "Ñ†ÐµÐµÐµÐ¼"],
    silly: ["Ñ‚ÑƒÐ¿Ð° Ñ Ð±Ð»Ð¸Ð½" , "Ñ‚Ð¾ÐºÐ° Ð´Ð»Ñ Ñ‚ÐµÐ±Ñ"],
  };


await sendSequence(["Ñ‚Ð°Ðº Ð½Ñƒ", "Ñ Ð¿Ñ€ÐµÐ´ÑƒÐ¿Ñ€ÐµÐ¶Ð´Ð°Ð»Ð°, Ñ‡Ñ‚Ð¾ Ð¼Ð¾Ð¶ÐµÑ‚ Ð±ÑƒÐ´ÐµÑ‚ Ð½ÐµÐ¼Ð½Ð¾Ð¶ÐºÐ° ÐºÑ€Ð¸Ð½Ð¶, Ð½Ð¾ Ð´Ð°Ð»ÑŒÑˆÐµ Ð±Ð¾Ð»ÑŒÑˆÐµ"]);
  isBusy = false;

  const holding = await ask([
    { label: "Ñ Ð´ÐµÑ€Ð¶ÑƒÑÑŒ", value: "hold" },
    { label: "Ñ ÑƒÐ¶Ðµ Ð²ÑÑ‘", value: "done" },
    { label: "Ñ‚Ñ‹ ÑÐ¼ÐµÑˆÐ½Ð°Ñ", value: "funny" },
  ]);

  isBusy = true;
  const holdingReplies = {
    hold: ["ÑƒÐ¼Ð½Ð¸Ñ‡ÐºÐ° Ð¼Ð¾Ñ"],
    done: ["ÐÐ•Ð¢ Ð ÐÐÐž", "Ñƒ Ð½Ð°Ñ ÐµÑ‰Ðµ Ð¿Ñ€Ð¾Ð³Ñ€Ð°Ð¼Ð¼Ð° Ð¼Ð¸Ð½Ð¸Ð¼ÑƒÐ¼"],
    funny: ["Ñ Ð²Ð¾Ð¾Ð±Ñ‰Ðµ-Ñ‚Ð¾ ÑÐµÑ€ÑŒÐµÐ·Ð½Ñ‹Ð¹ Ð¿Ñ€Ð¾Ð³Ñ€Ð°Ð¼Ð¼Ð¸ÑÑ‚ Ð°Ð»Ð¾ Ð±Ð»Ð¸Ð½", "Ð¿Ð¾Ñ‡Ñ‚Ð¸"],
  };
  await sendSequence(holdingReplies[holding]);
  await sendSequence(["Ð¿Ñ€Ð¾Ð²ÐµÑ€ÐºÐ° ÑÐ²ÑÐ·Ð¸", "Ñ‚Ñ‹ Ñ‚Ð°Ð¼ ÐºÐ°Ðº?"]);
  isBusy = false;

  const mood = await ask([
    
    { label: "Ñ ÑƒÐ»Ñ‹Ð±Ð½ÑƒÐ»Ð°ÑÑŒ", value: "smile" },
    { label: "Ñ Ð½Ðµ Ð·Ð½Ð°ÑŽ Ñ‡Ñ‚Ð¾ ÑÐºÐ°Ð·Ð°Ñ‚ÑŒ", value: "silent" },
    { label: "Ð¿Ñ€Ð¾Ð´Ð¾Ð»Ð¶Ð°Ð¹", value: "go" },
  ]);

  isBusy = true;
  const moodReplies = {
   
    smile: ["Ð²ÑÐµ", "ÑÐ°Ð¹Ñ‚ Ð²Ñ‹Ð¿Ð¾Ð»Ð½ÐµÐ½", "Ð¼Ð¾Ð¶Ð½Ð¾ Ð·Ð°ÐºÑ€Ñ‹Ð²Ð°Ñ‚ÑŒ", "Ð°Ð»Ð¾ Ð½ÐµÑ‚ Ð½Ðµ ÑÐ¼ÐµÐ¹, Ð½Ðµ Ð·Ð°ÐºÑ€Ñ‹Ð²Ð°Ð¹"],
    silent: ["Ð¼Ð¾Ð¶Ð½Ð¾ Ð½Ð¸Ñ‡ÐµÐ³Ð¾ Ð½Ðµ Ð³Ð¾Ð²Ð¾Ñ€Ð¸Ñ‚ÑŒ", "Ð¿Ñ€Ð¾ÑÑ‚Ð¾ Ð±ÑƒÐ´ÑŒ Ñ‚ÑƒÑ‚"],
    go: ["Ð´Ð°, Ð¼Ð¾Ñ Ð»ÑŽÐ±Ð¸Ð¼Ð°Ñ" , "ÑÑÑ€ Ð´Ð° ÑÑÑ€"],  
  };



  await sendSequence(moodReplies[mood]);
  await sendSequence(voiceReplies[voiceReply]);
  await sendSequence([
    "ÐµÑ‰Ðµ Ñƒ Ð¼ÐµÐ½Ñ ÐµÑÑ‚ÑŒ Ñ‡ÐµÑ€Ð½Ð¾Ð²Ð¸ÐºÐ¸",
    "Ñ‚Ð¸Ð¿Ð° ÑÐ¾Ð¾Ð±Ñ‰ÐµÐ½Ð¸Ñ, ÐºÐ¾Ñ‚Ð¾Ñ€Ñ‹Ðµ Ñ Ð¼Ð¾Ð³Ð»Ð° Ð±Ñ‹ Ð¾Ñ‚Ð¿Ñ€Ð°Ð²Ð¸Ñ‚ÑŒ Ñ‚ÐµÐ±Ðµ Ð² Ñ€Ð°Ð·Ð½Ñ‹Ðµ Ð¼Ð¾Ð¼ÐµÐ½Ñ‚Ñ‹",
    "Ð½Ð¾ Ð½Ðµ Ð¾Ñ‚Ð¿Ñ€Ð°Ð²Ð¸Ð»Ð°",
    "Ð¿Ð¾Ñ‚Ð¾Ð¼Ñƒ Ñ‡Ñ‚Ð¾ Ñ Ð·Ð°Ð³Ð°Ð´Ð¾Ñ‡Ð½Ð°Ñ Ð²Ð¸Ð´Ð¸Ñˆ ÐºÐ°ÐºÐ°Ñ, Ð¼Ð½Ðµ Ð½ÑƒÐ¶Ð½Ð° ÐºÐ°Ñ€Ñ‚Ð¸Ð½ÐºÐ° ÑÐ¾ ÑÐ¿Ð°Ð½Ñ‡Ð±Ð¾Ð±Ð¾Ð¼ Ð² ÐºÐ°Ð¿ÑŽÑˆÐ¾Ð½Ðµ Ð Ð–Ð£",
  ]);

  await new Promise((resolve) => {
    createUnlockCard({
      title: "Ð°Ñ€Ñ…Ð¸Ð² Ñ‡ÐµÑ€Ð½Ð¾Ð²Ð¸ÐºÐ¾Ð²",
      items: [
        {
          label: "ÐºÐ¾Ð³Ð´Ð° Ñ ÑÐºÑƒÑ‡Ð°Ð»Ð°",
          opened: openedDrafts,
          text:
            "Ð¯ Ñ‚Ð°Ðº ÑÐºÑƒÑ‡Ð°ÑŽ Ð¿Ð¾ Ñ‚ÐµÐ±Ðµ, Ð½Ðµ Ñ‚Ð¾Ð»ÑŒÐºÐ¾ ÐºÐ¾Ð³Ð´Ð° Ñ‚ÐµÐ±Ñ Ð½ÐµÑ‚ Ñ€ÑÐ´Ð¾Ð¼. Ð˜Ð½Ð¾Ð³Ð´Ð° Ñ ÑÐºÑƒÑ‡Ð°ÑŽ Ð´Ð°Ð¶Ðµ ÐºÐ¾Ð³Ð´Ð° Ð¼Ñ‹ Ð¿ÐµÑ€ÐµÐ¿Ð¸ÑÑ‹Ð²Ð°ÐµÐ¼ÑÑ Ð¸Ð»Ð¸ Ð³Ð¾Ð²Ð¾Ñ€Ð¸Ð¼ Ð¿Ð¾ Ð·Ð²Ð¾Ð½ÐºÑƒ, Ð¿Ð¾Ñ‚Ð¾Ð¼Ñƒ Ñ‡Ñ‚Ð¾ Ñ…Ð¾Ñ‡ÐµÑ‚ÑÑ Ð´ÐµÑ€Ð¶Ð°Ñ‚ÑŒ Ñ‚ÐµÐ±Ñ Ð·Ð° Ñ€ÑƒÐºÑƒ",
        },
        {
          label: "ÐºÐ¾Ð³Ð´Ð° Ñ‚Ñ‹ Ð±Ñ‹Ð»Ð° ÑÐ¼ÐµÑˆÐ½Ð°Ñ",
          opened: openedDrafts,
          text:
            "Ð¢Ñ‹ Ð²ÑÐµÐ³Ð´Ð° Ð¾Ñ‡ÐµÐ½ÑŒ ÑÐ¼ÐµÑˆÐ½Ð°Ñ, Ð½Ð¾ Ð¸Ð½Ð¾Ð³Ð´Ð° Ð¾ÑÐ¾Ð±ÐµÐ½Ð½Ð¾. ÐšÐ¾Ð³Ð´Ð° Ð½ÐµÑ€Ð²Ð½Ð¸Ñ‡Ð°ÐµÑˆÑŒ Ð¿Ð¾ Ð¼ÐµÐ»Ð¾Ñ‡Ð°Ð¼, ÐºÐ¾Ð³Ð´Ð° Ð³Ð¾Ð²Ð¾Ñ€Ð¸ÑˆÑŒ Ñ‡Ñ‚Ð¾ Ñ‚Ð¾ Ñ‚Ð¸Ð¿Ð° ÑÐµÐ»Ð°-Ð´Ð°Ð»Ð° Ð¸Ð»Ð¸ ÐºÐ¾Ð³Ð´Ð° Ð¿Ñ€Ð¾ÑÑ‚Ð¾ Ð½Ð°Ñ‡Ð¸Ð½Ð°ÐµÑˆÑŒ Ð½ÐµÑÑ‚Ð¸ Ñ‡ÑƒÑˆÑŒ. ÐœÐ½Ðµ Ð²ÑÐµ ÑÑ‚Ð¾ Ð¾Ñ‡ÐµÐ½ÑŒ Ð½Ñ€Ð°Ð²Ð¸Ñ‚ÑÑ, Ð¿Ñ€Ð¾Ð´Ð¾Ð»Ð¶Ð°Ð¹ Ð² Ñ‚Ð¾Ð¼ Ð¶Ðµ Ð´ÑƒÑ…Ðµ",
        },
        {
          label: "ÐºÐ¾Ð³Ð´Ð° Ñ Ñ…Ð¾Ñ‚ÐµÐ»Ð° ÑÐºÐ°Ð·Ð°Ñ‚ÑŒ Ð²Ð°Ð¶Ð½Ð¾Ðµ",
          opened: openedDrafts,
          text:
            "ÐœÐ½Ðµ ÐºÐ°Ð¶ÐµÑ‚ÑÑ, Ñ‚Ñ‹ Ð´ÐµÐ»Ð°ÐµÑˆÑŒ Ð¼Ð¾ÑŽ Ð¶Ð¸Ð·Ð½ÑŒ Ð¼ÑÐ³Ñ‡Ðµ Ð¸ ÑÐ²ÐµÑ‚Ð»ÐµÐµ(?). ÐÐµ Ð¿Ñ€Ð¾Ñ‰Ðµ Ð¸ Ð½Ðµ Ð¸Ð´ÐµÐ°Ð»ÑŒÐ½ÐµÐµ, Ð¸Ð¼ÐµÐ½Ð½Ð¾ Ð¼ÑÐ³Ñ‡Ðµ. Ð˜ ÑÑ‚Ð¾ ÑƒÐ¶Ðµ Ð¾Ñ‡ÐµÐ½ÑŒ Ð¼Ð½Ð¾Ð³Ð¾, Ð·Ð° ÑÑ‚Ð¾ Ñ‚Ñ‹ Ð¼Ð½Ðµ Ð¾Ñ‡ÐµÐ½ÑŒ Ð´Ð¾Ñ€Ð¾Ð³Ð°",
        },
      ],
      onComplete: resolve,
    });
  });

  await sendSequence(["Ð½Ñƒ Ð²Ð¾Ñ‚", "Ñ‚ÐµÐ¿ÐµÑ€ÑŒ Ñ‚Ñ‹ Ð¾Ñ„Ð¸Ñ†Ð¸Ð°Ð»ÑŒÐ½Ð¾ Ð¿Ñ€Ð¾Ñ‡Ð¸Ñ‚Ð°Ð»Ð° Ð¼Ð¾Ðµ ÑÐµÑ€Ð´Ñ†Ðµ", "Ð¿Ð¾Ð·Ð´Ñ€Ð°Ð²Ð»ÑÑŽ, Ð´Ð¾ÑÑ‚ÑƒÐ¿ Ð¿Ð¾Ð²Ñ‹ÑˆÐµÐ½"]);
  isBusy = false;

  const access = await ask([
    { label: "Ñ ÑÐ¾Ñ…Ñ€Ð°Ð½ÑŽ ÑÑ‚Ð¾", value: "save" },
    { label: "Ð¿Ð¸ÑˆÐ¸ Ð¼Ð½Ðµ Ñ‚Ð°ÐºÐ¾Ðµ Ð½Ðµ Ð¿Ð¾ Ð¿Ñ€Ð°Ð·Ð´Ð¸ÐºÐ°Ð¼ ", value: "write" },
    { label: "Ð´Ð¾ÑÑ‚ÑƒÐ¿ Ð¿Ñ€Ð¸Ð½ÑÑ‚", value: "access" },
  ]);

  isBusy = true;
  const accessReplies = {
    save: ["Ñ Ð½Ð°Ð´ÐµÑÐ»Ð°ÑÑŒ, Ñ‡Ñ‚Ð¾ Ñ‚Ñ‹ Ð·Ð°Ñ…Ð¾Ñ‡ÐµÑˆÑŒ"],
    write: ["Ð±ÑƒÐ´Ñƒ", "Ð¿Ð¾ÑÑ‚Ð°Ñ€Ð°ÑŽÑÑŒ", "ÐºÑƒÑÐ°Ð¹ Ñ‡Ð°Ñ‰Ðµ"],
    access: ["Ñ†ÐµÐ¼", "Ð¿Ð¾Ð»ÑŒÐ·Ð¾Ð²Ð°Ñ‚ÐµÐ»ÑŒ ÐºÐ¸ÑÐ¾Ð½ÑŒÐºÐ° Ð°Ð²Ñ‚Ð¾Ñ€Ð¸Ð·Ð¾Ð²Ð°Ð½"],
  };
  await sendSequence(accessReplies[access]);
  await sendSequence([
    "Ð´Ð°Ð»ÑŒÑˆÐµ Ð±ÑƒÐ´ÑƒÑ‚ ÐºÐ°Ñ€Ñ‚Ð¸Ð½ÐºÐ¸",
    "Ð¿Ð¾Ñ‚Ð¾Ð¼Ñƒ Ñ‡Ñ‚Ð¾ Ñ Ð½Ðµ Ð¿Ñ€Ð¸Ð´ÑƒÐ¼Ð°Ð»Ð° Ð¿Ð¾Ñ‡ÐµÐ¼Ñƒ Ð±Ð»Ð¸Ð½",
    "Ñ‚Ð°Ðº Ð½Ð°Ð´Ð¾ ÐºÐ¾Ñ€Ð¾Ñ‡Ðµ",
  ]);

  await createMemoryCard({
    title: "Ð¼Ð°Ð»ÐµÐ½ÑŒÐºÐ°Ñ Ð³Ð°Ð»ÐµÑ€ÐµÑ ÑÐ¼ÐµÑ…ÑƒÑÑ‚Ð¸Ð½ÐºÐ¸",
    cover: "4 ÐºÐ°Ñ€Ñ‚Ð¸Ð½ÐºÐ¸",
    button: "Ð¾Ñ‚ÐºÑ€Ñ‹Ñ‚ÑŒ Ð³Ð°Ð»ÐµÑ€ÐµÑŽ",
    text:
      "Ð¯ ÐÐ• ÐŸÐ•Ð Ð•Ð¡Ð¢ÐÐÐ£ ÐœÐžÐœÐ•ÐÐ¢Ð« Ð˜Ð¡ÐšÐÐ¢Ð¬ Ð¢ÐÐšÐ˜Ð•. Ð±Ð¾ÑˆÐµ Ñ Ð¿ÐµÑ€ÐµÑ‡Ñ‚Ð°Ð»Ð° Ð½ÐµÐºÐ¾Ñ‚Ð¾Ñ€Ñ‹Ðµ Ð¼Ð¾Ð¼ÐµÐ½Ñ‚Ñ‹ Ð½Ð°ÑˆÐµÐ¹ Ð¿ÐµÑ€ÐµÐ¿Ð¸ÑÐºÐ¸, Ñ Ñ‰Ð°Ñ Ñ€Ð°ÑÐ¿Ð»Ð°Ñ‡ÑƒÑÑŒ Ð¾Ñ‚ Ð¼Ð¸Ð»Ð¾Ñ‚Ñ‹",
  });

  await sendSequence(["Ñ Ð±Ñ‹, ÐºÐ¾Ð½ÐµÑ‡Ð½Ð¾, Ð´Ð¾Ð±Ð°Ð²Ð¸Ð»Ð° ÑÑŽÐ´Ð° Ð²ÐµÑÑŒ Ð¿Ð¸ÑÐµÑ†", "Ð½Ð¾ Ñ‚Ð¾Ð³Ð´Ð° ÑÐ°Ð¹Ñ‚ Ð±Ñ‹ Ð·Ð°ÐºÐ¾Ð½Ñ‡Ð¸Ð»ÑÑ Ð² Ñ‚Ð²Ð¾Ðµ 15 Ð»ÐµÑ‚Ð¸Ðµ ", "Ñ‚ÐµÐ¿ÐµÑ€ÑŒ Ð²Ñ‹Ð±Ð¸Ñ€Ð°Ð¹",]);

  await new Promise((resolve) => {
    createUnlockCard({
      title: "Ð²Ñ‹Ð±ÐµÑ€Ð¸, Ñ‡Ñ‚Ð¾ Ð¾Ñ‚ÐºÑ€Ñ‹Ñ‚ÑŒ",
      items: [
        {
          label: "Ñ‡Ñ‚Ð¾ Ñ Ð¼Ð½Ðµ Ð² Ñ‚ÐµÐ±Ðµ Ð½Ñ€Ð°Ð²Ð¸Ñ‚ÑÑ",
          opened: openedWishes,
          text:
            "Ñ Ð»ÑŽÐ±Ð»ÑŽ, ÐºÐ°Ðº Ñ‚Ñ‹ ÑÑƒÑ‰ÐµÑÑ‚Ð²ÑƒÐµÑˆÑŒ Ñ‡ÐµÑÑ‚Ð½Ð°. ÐºÐ°Ðº Ñ‚Ñ‹ Ð¼Ð¾Ð¶ÐµÑˆÑŒ Ð±Ñ‹Ñ‚ÑŒ ÑÐ¼ÐµÑˆÐ½Ð¾Ð¹ ÑˆÐ¾ Ð¿Ð¸ÑÐ´Ð°, ÑƒÐ¿Ñ€ÑÐ¼Ð¾Ð¹ Ñ‚Ð°ÐºÐ¾Ð¹ Ñ‡Ñ‚Ð¾ ÐºÑƒÑ€Ð²Ð°, Ð½ÐµÐ¶Ð½Ð¾Ð¹, ÑÑ‚Ñ€Ð°Ð½Ð½Ð¾Ð¹ Ð¸ Ð¾Ñ‡ÐµÐ½ÑŒ Ð¾Ñ‡ÐµÐ½ÑŒ Ð¼Ð¸Ð»Ð¾Ð¹. Ñ€ÑÐ´Ð¾Ð¼ Ñ Ñ‚Ð¾Ð±Ð¾Ð¹ Ð¼Ð½Ðµ Ð¼Ð¾Ð¶Ð½Ð¾ Ð¿Ñ€Ð¾ÑÑ‚Ð¾ Ð±Ñ‹Ñ‚ÑŒ",
        },
        {
          label: "Ñ‡Ñ‚Ð¾ Ñ Ñ‚ÐµÐ±Ðµ Ð¶ÐµÐ»Ð°ÑŽ",
          opened: openedWishes,
          text:
            "Ñ Ð¶ÐµÐ»Ð°ÑŽ Ñ‚ÐµÐ±Ðµ Ð½Ð°ÑˆÐµÐ¹ ÑÐ¾Ð²Ð¼ÐµÑÑ‚Ð½Ð¾Ð¹ ÑÑ‚Ð°Ñ€Ð¾ÑÑ‚Ð¸, Ð¶ÐµÐ»Ð°ÑŽ Ñ‡Ñ‚Ð¾Ð±Ñ‹ Ð²ÑÐµ Ð±Ñ‹Ð»Ð¾ Ñ…Ð¾Ñ€Ð¾ÑˆÐ¾ Ð¸ Ñ‚Ñ‹ Ð½Ð¸ÐºÐ¾Ð³Ð´Ð° Ð½Ð¸ÐºÐ¾Ð³Ð´Ð° Ð½Ðµ Ð¿Ð»Ð°ÐºÐ°Ð»Ð° ÐºÐ¸ÑÐ°. Ñ Ð¾Ñ‡ÐµÐ½ÑŒ Ð½Ðµ Ð»ÑŽÐ±Ð»ÑŽ ÐºÐ¾Ð³Ð´Ð° Ñ‚Ñ‹ Ð¿Ð»Ð°Ñ‡ÐµÑˆÑŒ, ÐµÑÐ»Ð¸ Ð³Ñ€ÑƒÑÑ‚Ð½Ð¾ Ñ‚Ð¾ Ð¼Ð½Ðµ Ð¿Ð¸ÑˆÐ¸ Ð¾Ð±ÑÐ·Ð°Ñ‚ÐµÐ»ÑŒÐ½Ð¾. Ð¸ ÐµÑ‰Ðµ Ð¶ÐµÐ»Ð°ÑŽ Ð¼Ð½Ð¾Ð³Ð¾ Ð¼Ð½Ð¾Ð³Ð¾ Ð´ÐµÐ½ÐµÐ³. Ñ†ÐµÐ¼ Ñ†ÐµÐ¼",
        },
        {
          label: "Ñ‡Ñ‚Ð¾ Ñ Ñ…Ð¾Ñ‡Ñƒ Ð½Ð°Ð¼",
          opened: openedWishes,
          text:
            "Ñ Ñ…Ð¾Ñ‡Ñƒ Ð½Ð°Ð¼ ÐµÑ‰Ðµ Ð¼Ð½Ð¾Ð³Ð¾ Ñ€Ð°Ð·Ð³Ð¾Ð²Ð¾Ñ€Ð¾Ð² Ð¸ Ð¼Ð¾Ð¼ÐµÐ½Ñ‚Ð¾Ð². Ñ‚ÑƒÐ¿Ñ‹Ñ… Ð¾Ñ‡ÐµÐ½ÑŒ, Ð²Ð°Ð¶Ð½Ñ‹Ñ…, Ð½Ð¾Ñ‡Ð½Ñ‹Ñ…, ÑÐ¾Ð½Ð½Ñ‹Ñ…, ÑÐ¼ÐµÑˆÐ½Ñ‹Ñ…. Ñ…Ð¾Ñ‡Ñƒ â€œÑ‚Ñ‹ Ð½Ðµ ÑÐ¿Ð¸ÑˆÑŒ?â€. Ñ…Ð¾Ñ‡Ñƒ â€œÑÐ¼Ð¾Ñ‚Ñ€Ð¸ Ñ‡Ñ‚Ð¾ Ð½Ð°ÑˆÐ»Ð°â€. Ñ…Ð¾Ñ‡Ñƒ â€œÑ Ñ€ÑÐ´Ð¾Ð¼â€. Ñ…Ð¾Ñ‡Ñƒ Ð½Ð°Ñ Ð¸ Ñ‚ÐµÐ±Ñ",
        },
      ],
      onComplete: resolve,
    });
  });

  await sendSequence([
    "Ð»Ð°Ð´Ð½Ð¾",
    "ÐºÐ°Ð¶ÐµÑ‚ÑÑ, Ñ Ñ‰Ð°Ñ ÑÑ‚Ð°Ð½Ñƒ ÑÐ¾Ð²ÑÐµÐ¼ ÑÐµÑ€ÑŒÐµÐ·Ð½Ð¾Ð¹",
    "Ñ‚ÑÐ¶ÐºÐ¾ Ñ‚ÑÐ¶ÐºÐ¾",
    "Ð·Ð½Ð°ÐµÑˆÑŒ",
    "Ñ Ð¿Ñ€Ð°Ð²Ð´Ð° Ð¾Ñ‡ÐµÐ½ÑŒ Ñ€Ð°Ð´Ð°, Ñ‡Ñ‚Ð¾ Ñ‚Ñ‹ ÐµÑÑ‚ÑŒ",
    "Ñ‚Ð¸Ð¿Ð° Ð±Ð»ÑÑ‚ÑŒ ÐºÐ¸Ñ",
    "ÑÑ‚Ð¾ ÐºÐ°Ðº Ñ„Ð°ÐºÑ‚",
    "ÐºÐ°Ðº Ñ‡Ñ‚Ð¾-Ñ‚Ð¾, Ð½Ð° Ñ‡Ñ‚Ð¾ Ð¼Ð¾Ð¶Ð½Ð¾ Ð¾Ð¿ÐµÑ€ÐµÑ‚ÑŒÑÑ(?) Ð¿Ð¾Ð½Ð¸Ð¼Ð°ÐµÑˆÑŒ",
    "Ñ Ð½Ðµ Ð²ÑÐµÐ³Ð´Ð° ÑƒÐ¼ÐµÑŽ Ð³Ð¾Ð²Ð¾Ñ€Ð¸Ñ‚ÑŒ ÐºÑ€Ð°ÑÐ¸Ð²Ð¾",
    "ÐµÑÐ»Ð¸ Ñ‡ÐµÑÑ‚Ð½Ð¾ Ñ‚Ð¾ Ð¼Ð½Ðµ ÐºÐ°Ð¶ÐµÑ‚ÑŒÑÑ Ñ‡Ñ‚Ð¾ Ð²Ð¾Ð¾Ð±Ñ‰Ðµ Ð½Ðµ ÑƒÐ¼ÐµÑŽ",
    "Ð½Ð¾ Ð·Ð° ÑÑ‚Ð¸Ð¼ Ð²ÑÐµ Ñ‚Ð¾ Ð¶Ðµ ÑÐ°Ð¼Ð¾Ðµ",
    "Ñ‚Ñ‹ Ð¼Ð½Ðµ Ð¾Ñ‡ÐµÐ½ÑŒ Ð´Ð¾Ñ€Ð¾Ð³Ð°, Ð° ÐµÑ‰Ðµ Ð¾Ñ‡ÐµÐ½ÑŒ Ð»ÑŽÐ±Ð¸Ð¼Ð°",
    "Ð¸ ÐµÑÐ»Ð¸ Ð²Ð´Ñ€ÑƒÐ³ Ñ‚Ñ‹ ÐºÐ¾Ð³Ð´Ð°-Ð½Ð¸Ð±ÑƒÐ´ÑŒ Ð·Ð°Ð±ÑƒÐ´ÐµÑˆÑŒ",
    "ÐºÐ°ÐºÐ°Ñ Ñ‚Ñ‹ Ð¼Ð¸Ð»Ð°Ñ",
    "ÐºÐ°ÐºÐ°Ñ Ñ‚Ñ‹ Ð»ÑŽÐ±Ð¸Ð¼Ð°Ñ",
    "ÐºÐ°ÐºÐ°Ñ Ñ‚Ñ‹ Ð±ÑƒÑÐ¸Ð½ÐºÐ° Ð¸ ÐºÐ¸ÑÐ°",
    "Ð¾Ñ‚ÐºÑ€Ð¾Ð¹ ÑÑ‚Ð¾ Ð¼ÐµÑÑ‚Ð¾",
    "Ñ ÑÐ¿ÐµÑ†Ð¸Ð°Ð»ÑŒÐ½Ð¾ Ð¾ÑÑ‚Ð°Ð²Ð¸Ð»Ð° Ð½Ð°Ð¿Ð¾Ð¼Ð¸Ð½Ð°Ð½Ð¸Ðµ",
  ]);
  isBusy = false;

  const remember = await ask([
    { label: "Ñ Ð·Ð°Ð¿Ð¾Ð¼Ð½ÑŽ", value: "remember" },
    { label: "Ñ Ð¾Ñ‚ÐºÑ€Ñ‹Ð»Ð°", value: "opened" },
    { label: "Ð¸Ð´Ð¸ ÑÑŽÐ´Ð°", value: "come" },
  ]);

  isBusy = true;
  const rememberReplies = {
    remember: ["Ñ…Ð¾Ñ€Ð¾ÑˆÐ¾", "Ð½Ð¾ Ñ Ð²ÑÐµ Ñ€Ð°Ð²Ð½Ð¾ Ð±ÑƒÐ´Ñƒ Ð½Ð°Ð¿Ð¾Ð¼Ð¸Ð½Ð°Ñ‚ÑŒ"],
    opened: ["Ð¸ Ñ Ð¾Ñ‡ÐµÐ½ÑŒ Ñ€Ð°Ð´Ð°, Ñ‡Ñ‚Ð¾ Ñ‚Ñ‹ Ð·Ð´ÐµÑÑŒ"],
    come: ["ÑƒÐ¶Ðµ Ð±ÐµÐ³Ñƒ Ð¼Ñ‹ÑÐ»ÐµÐ½Ð½Ð¾", "Ð¾Ñ‡ÐµÐ½ÑŒ Ð±Ñ‹ÑÑ‚Ñ€Ð¾", "ÑÑŽÐºÐ° Ñ Ð±ÐµÐ³ÑƒÐ½"],
  };
  await sendSequence(rememberReplies[remember]);
  await sendSequence(["Ð¿ÐµÑ€ÐµÐ´ Ñ„Ð¸Ð½Ð°Ð»Ð¾Ð¼ ÐµÑ‰Ðµ Ð¾Ð´Ð½Ð¾", "Ð¾Ð½Ð¾ Ñ‚Ð¸Ñ…Ð¾Ðµ", "Ð½Ð¾ Ð²Ð°Ð¶Ð½Ð¾Ðµ"]);

  await createMemoryCard({
    title: "Ð²Ð¾ÑÐ¿Ð¾Ð¼Ð¸Ð½Ð°Ð½Ð¸Ðµ 2",
    cover: "Ð¾Ñ‚ÐºÑ€Ñ‹Ñ‚ÑŒ",
    text:
      "Ð•ÑÑ‚ÑŒ Ð¼Ð¾Ð¼ÐµÐ½Ñ‚Ñ‹, Ð¿Ð¾ÑÐ»Ðµ ÐºÐ¾Ñ‚Ð¾Ñ€Ñ‹Ñ… Ñ‡ÐµÐ»Ð¾Ð²ÐµÐº ÑÑ‚Ð°Ð½Ð¾Ð²Ð¸Ñ‚ÑÑ Ð±Ð»Ð¸Ð¶Ðµ, Ð´Ð°Ð¶Ðµ ÐµÑÐ»Ð¸ Ð½Ð¸Ñ‡ÐµÐ³Ð¾ Ð¾Ð³Ñ€Ð¾Ð¼Ð½Ð¾Ð³Ð¾ Ð½Ðµ Ð¿Ñ€Ð¾Ð¸Ð·Ð¾ÑˆÐ»Ð¾. ÐŸÑ€Ð¾ÑÑ‚Ð¾ ÐºÐ°ÐºÐ¾Ð¹-Ñ‚Ð¾ Ñ€Ð°Ð·Ð³Ð¾Ð²Ð¾Ñ€. ÐšÐ°ÐºÐ°Ñ-Ñ‚Ð¾ Ñ„Ñ€Ð°Ð·Ð°. Ð˜ Ð¿Ð¾Ñ‚Ð¾Ð¼ Ñ‚Ñ‹ Ð¿Ð¾Ð½Ð¸Ð¼Ð°ÐµÑˆÑŒ: Ð°Ð³Ð°, Ð²Ð¾Ñ‚ ÑÑ‚Ð¾Ñ‚ Ñ‡ÐµÐ»Ð¾Ð²ÐµÐº Ñ‚ÐµÐ¿ÐµÑ€ÑŒ Ñƒ Ð¼ÐµÐ½Ñ Ð²Ð½ÑƒÑ‚Ñ€Ð¸ Ð³Ð´Ðµ-Ñ‚Ð¾ Ð¶Ð¸Ð²ÐµÑ‚.",
  });

  await sendSequence(["Ð½Ñƒ Ð²Ð¾Ñ‚", "Ñ ÑÐºÐ°Ð·Ð°Ð»Ð° ÑÐ»Ð°Ð²Ð° Ð±Ð¾Ð³Ñƒ", "Ñ‚ÐµÐ¿ÐµÑ€ÑŒ Ñ Ð±ÑƒÐ´Ñƒ Ð´ÐµÐ»Ð°Ñ‚ÑŒ Ð²Ð¸Ð´ Ñ‡Ñ‚Ð¾ Ñ Ð½Ðµ ÑƒÐ¼ÐµÑŽ Ð¾Ñ‚ Ð²Ð¾Ð»Ð½ÐµÐ½Ð¸Ñ, Ð±Ð¾ÑˆÐµ ÐºÐ¸Ñ Ñ ÑƒÐ¼Ñ€Ñƒ Ñ‰Ð°Ñ"]);
  isBusy = false;

  const blush = await ask([
    { label: "Ñ ÑÐ´ÐµÐ»Ð°ÑŽ Ð²Ð¸Ð´ Ñ‡Ñ‚Ð¾ Ð½Ð¸Ñ‡ÐµÐ³Ð¾ Ð½Ðµ ÑÐ»ÑƒÑ‡Ð¸Ð»Ð¾ÑÑŒ", value: "no" },
    { label: "Ñ…Ñ€ÑˆÐ¾", value: "late" },
    { label: "Ñ‚Ñ‹ Ð¼Ð¸Ð»Ð°Ñ", value: "mine" },
  ]);

  isBusy = true;
  const blushReplies = {
    no: ["ÑÐ¿Ð°ÑÐ¸Ð±Ð¾, Ð¾Ñ‡ÐµÐ½ÑŒ Ð±Ð»Ð°Ð³Ð¾Ñ€Ð¾Ð´Ð½Ð¾ Ñ Ñ‚Ð²Ð¾ÐµÐ¹ ÑÑ‚Ð¾Ñ€Ð¾Ð½Ñ‹"],
    late: ["Ñ†ÐµÐ¼"],
    mine: ["Ñ‚Ð° Ð±Ð»ÐµÐ½ ÑˆÑ‚Ð¾", "Ð½Ð¸ ÑÑ‚Ð° Ñ‚Ð¸ Ð¼Ð¸Ð»Ð°Ñ"],
  };
  await sendSequence(blushReplies[blush]);
  await sendSequence([
    "Ð»Ð°Ð´Ð½Ð¾",
    "Ñ‚ÐµÐ¿ÐµÑ€ÑŒ ÑÐ°Ð¼Ð¾Ðµ Ð³Ð»Ð°Ð²Ð½Ð¾Ðµ",
    "Ñ Ð½Ðµ Ð±ÑƒÐ´Ñƒ Ð´ÐµÐ»Ð°Ñ‚ÑŒ Ð²Ð¸Ð´, Ñ‡Ñ‚Ð¾ ÑÑ‚Ð¾ Ð¿Ñ€Ð¾ÑÑ‚Ð¾ ÑÐ°Ð¹Ñ‚",
    "ÑÑ‚Ð¾ Ð½Ðµ Ð¿Ñ€Ð¾ÑÑ‚Ð¾ ÑÐ°Ð¹Ñ‚",
    "ÑÑ‚Ð¾ Ñ Ð¿Ñ‹Ñ‚Ð°Ð»Ð°ÑÑŒ Ð´Ð¾Ñ‚ÑÐ½ÑƒÑ‚ÑŒÑÑ Ð´Ð¾ Ñ‚ÐµÐ±Ñ Ñ‡ÐµÑ€ÐµÐ· ÑÐºÑ€Ð°Ð½",
    "Ð¸ Ð¾ÑÑ‚Ð°Ð²Ð¸Ñ‚ÑŒ ÑÐ²Ð¾Ð¸ Ð¿Ñ€Ð¸ÐºÐ¾ÑÐ½Ð¾Ð²Ð°Ð½Ð¸Ñ ",
    "Ð¿Ð¾Ñ‚Ð¾Ð¼Ñƒ Ñ‡Ñ‚Ð¾ Ñ‚Ñ‹ Ð·Ð°ÑÐ»ÑƒÐ¶Ð¸Ð²Ð°ÐµÑˆÑŒ Ð½Ðµ Ð¿Ñ€Ð¾ÑÑ‚Ð¾ ÑÐ»Ð¾Ð²Ð°",
    "Ñ‚Ñ‹ Ð·Ð°ÑÐ»ÑƒÐ¶Ð¸Ð²Ð°ÐµÑˆÑŒ Ñ†ÐµÐ»Ñ‹Ð¹ Ð¼Ð°Ð»ÐµÐ½ÑŒÐºÐ¸Ð¹ Ð¼Ð¸Ñ€",
    "Ð¿ÑƒÑÑ‚ÑŒ Ð´Ð°Ð¶Ðµ Ð¾Ð½ Ð¿Ð¾Ð¼ÐµÑ‰Ð°ÐµÑ‚ÑÑ Ð² Ñ‚ÐµÐ»ÐµÑ„Ð¾Ð½Ðµ",
  ]);
  isBusy = false;

  const ready = await ask([
    { label: "Ñ Ð³Ð¾Ñ‚Ð¾Ð²Ð°", value: "ready" },
    { label: "Ð¼Ð½Ðµ ÑÑ‚Ñ€Ð°ÑˆÐ½Ð¾, Ð½Ð¾ Ð´Ð°", value: "scared" },
    { label: "Ð´Ð°Ð²Ð°Ð¹ ÐºÐ¾Ð½ÐµÑ† ÑƒÐ¶Ðµ", value: "final" },
  ]);

  isBusy = true;
  const readyReplies = {
    ready: ["Ñ…Ð¾Ñ€Ð¾ÑˆÐ¾, ÐºÐ¸ÑÐ¾Ð½ÑŒÐºÐ°"],
    scared: [ "Ð´Ð°Ð²Ð°Ð¹ Ð²Ð¼ÐµÑÑ‚Ðµ ÑÑÑ‹ÐºÐ°Ñ‚ÑŒÑÑ, Ð´ÐµÑ€Ð¶Ð¸ Ð¼ÐµÐ½Ñ Ð·Ð° Ñ€ÑƒÐºÑƒ"],
    final: ["ÐºÐ¾Ð¼Ð°Ð½Ð´ÑƒÐµÑ‚ ÑƒÐ¶Ðµ Ð¾Ð½Ð°"],
  };
  await sendSequence(readyReplies[ready]);
  await sendSequence(["Ð¿Ð¾ÑÐ»ÐµÐ´Ð½ÑÑ ÐºÐ°Ð¿ÑÑƒÐ»Ð°", "Ñ‚Ð°Ð¼ ÑÐ°Ð¼Ð¾Ðµ Ð²Ð°Ð¶Ð½Ð¾Ðµ", "Ð¾Ñ‚ÐºÑ€Ð¾Ð¹, ÐºÐ¾Ð³Ð´Ð° Ð±ÑƒÐ´ÐµÑˆÑŒ Ð³Ð¾Ñ‚Ð¾Ð²Ð°"]);
  await createRevealMessage({
    title: "ÐºÐ°Ð¿ÑÑƒÐ»Ð° Ð²Ñ€ÐµÐ¼ÐµÐ½Ð¸",
    buttonLabel: "Ð¾Ñ‚ÐºÑ€Ñ‹Ñ‚ÑŒ, ÐºÐ¾Ð³Ð´Ð° Ð±ÑƒÐ´ÐµÑˆÑŒ Ð³Ð¾Ñ‚Ð¾Ð²Ð°",
    text:
      "Ñ Ð´Ð½ÐµÐ¼ Ñ€Ð¾Ð¶Ð´ÐµÐ½Ð¸Ñ, Ð¼Ð¾Ñ ÐºÐ¸ÑÐ¾Ð½ÑŒÐºÐ°.<br>Ñ‚Ñ‹ Ð²Ð°Ð¶Ð½Ð° Ð¼Ð½Ðµ, Ð° ÐµÑ‰Ðµ Ñ‚Ñ‹ Ð¾Ñ‡ÐµÐ½ÑŒ Ð»ÑŽÐ±Ð¸Ð¼Ð°<br>Ñ‚Ñ‹ Ð½Ðµ ÑÐ»ÑƒÑ‡Ð°Ð¹Ð½Ð°Ñ Ð² Ð¼Ð¾ÐµÐ¹ Ð¶Ð¸Ð·Ð½Ð¸.<br>Ð¼Ð½Ðµ Ð¾Ñ‡ÐµÐ½ÑŒ Ð¿Ð¾Ð²ÐµÐ·Ð»Ð¾, Ñ‡Ñ‚Ð¾ Ñ‚Ñ‹ ÐµÑÑ‚ÑŒ.<br> Ñ‚ÐµÐ±Ðµ ÑƒÐ¶Ðµ 14 Ð»ÐµÑ‚, Ð¿Ð¾Ñ‡Ñ‚Ð¸ Ð²Ð·Ñ€Ð¾ÑÐ»Ð°Ñ <br>Ñ†ÐµÐ¼ Ñ†ÐµÐ¼ Ñ†ÐµÐ¼. <br> Ñ Ð¾Ñ‡ÐµÐ½ÑŒ Ð¾Ñ‡ÐµÐ½ÑŒ Ñ€Ð°Ð´Ð° Ñ‡Ñ‚Ð¾ Ð¿Ð¾Ð·Ð½Ð°ÐºÐ¾Ð¼Ð¸Ð»Ð°ÑÑŒ Ñ Ñ‚Ð¾Ð±Ð¾Ð¹, Ñ‡Ñ‚Ð¾ Ñ‚Ñ‹ ÐµÑÑ‚ÑŒ Ð¸ Ð±ÑƒÐ´ÐµÑˆÑŒ. <br> Ñ Ñ€Ð°Ð´Ð° Ñ‡Ñ‚Ð¾ Ñƒ Ð½Ð°Ñ Ð±ÑƒÐ´ÐµÑ‚ Ð½Ð°ÑˆÐµ Ð¼Ñ‹, Ð½Ð°ÑˆÐµ Ð²Ñ€ÐµÐ¼Ñ Ð¸ Ð½Ð°ÑˆÐ¸ Ð¼Ð¾Ð¼ÐµÐ½Ñ‚Ñ‹. <br> Ñ Ð¾Ñ‡ÐµÐ½ÑŒ Ð¾Ñ‡ÐµÐ½ÑŒ Ñ€Ð°Ð´Ð° Ñ‡Ñ‚Ð¾ Ñ‚Ñ‹ ÐµÑÑ‚ÑŒ, Ð¿Ð¸ÑˆÐ¸ Ð¸ Ð·Ð²Ð¾Ð½Ð¸ Ð¼Ð½Ðµ Ð² Ð»ÑŽÐ±Ð¾Ð¹ Ð¼Ð¾Ð¼ÐµÐ½Ñ‚ <br> Ð»ÑŽÐ±Ð»ÑŽ Ñ‚ÐµÐ±Ñ ÑÐ¸Ð»ÑŒÐ½Ð¾, Ð±ÑƒÑÐ¸Ð½ÐºÐ° "
  });
  await sendSequence(["Ð²Ð¾Ñ‚", "Ñ‚ÐµÐ¿ÐµÑ€ÑŒ Ñ‚Ð¾Ñ‡Ð½Ð¾ Ð²ÑÑ‘ ÑÐºÐ°Ð·Ð°Ð»Ð°", "Ñ…Ð¾Ñ‚Ñ Ð½ÐµÑ‚", "Ñ Ð±Ñ‹ Ð¼Ð¾Ð³Ð»Ð° ÐµÑ‰Ðµ Ñ‡Ð°ÑÐ° Ñ‚Ñ€Ð¸", "Ð½Ð¾ ÑÐ°Ð¹Ñ‚ Ð½Ðµ Ñ€ÐµÐ·Ð¸Ð½Ð¾Ð²Ñ‹Ð¹", "Ð¿Ð¾Ñ‡Ñ‚Ð¸"]);
  createFinalCard();
  clearReplies();
  isBusy = false;
};

run();
