const mealLabels = {
  breakfast: "早餐",
  lunch: "午餐",
  dinner: "晚餐",
  lateNight: "宵夜"
};

const priceLabels = {
  budget: "省錢",
  normal: "平價",
  luxury: "奢華"
};

const defaultFoods = [
  { name: "麥味登", meal: "breakfast", price: "normal", hint: "你確定要吃麥味登不是麥當勞?" },
  { name: "麥當勞", meal: "breakfast", price: "normal", hint: "永支老麥!!" },
  { name: "紅橘子", meal: "breakfast", price: "normal", hint: "套餐挺便宜 推推" },
  { name: "MJ Brunch", meal: "breakfast", price: "normal", hint: "有點貴 但好吃!!" },
  { name: "1817", meal: "breakfast", price: "normal", hint: "我勸你先訂個位!!" },
  { name: "棕梠樹", meal: "breakfast", price: "normal", hint: "1817沒開才吃這個??" },
  { name: "麥當勞", meal: "lunch", price: "normal", hint: "永支老麥!!" },
  { name: "王煮麵鋪", meal: "lunch", price: "normal", hint: "臭豆腐好吃!!" },
  { name: "阿麗", meal: "lunch", price: "normal", hint: "雞便+蛋花湯" },
  { name: "文倉雞", meal: "lunch", price: "normal", hint: "雞肉便當可以去骨!!" },
  { name: "一心丼", meal: "lunch", price: "normal", hint: "沒有菜 營養不均衡" },
  { name: "老宋排骨", meal: "lunch", price: "normal", hint: "排骨飯很飽 鍋燒麵也不錯" },
  { name: "小新營牛肉麵", meal: "lunch", price: "normal", hint: "小新贏 風間輸了" },
  { name: "健康那件小事", meal: "lunch", price: "normal", hint: "最近減肥喔 吃那麼健康!" },
  { name: "雲谷", meal: "lunch", price: "normal", hint: "今天要吃什麼組合?" },
  { name: "東森", meal: "lunch", price: "normal", hint: "最近花錢花太兇?" },
  { name: "八方", meal: "lunch", price: "normal", hint: "鍋貼現在真的很貴!" },
  { name: "虎緣鐵板燒", meal: "lunch", price: "normal", hint: "學生證免費加蛋 記得帶" },
  { name: "麥當勞", meal: "dinner", price: "normal", hint: "永支老麥!!" },
  { name: "小時候牛排", meal: "dinner", price: "luxury", hint: "不想長大了" },
  { name: "六扇門", meal: "dinner", price: "normal", hint: "進去的時候只開了一扇門" },
  { name: "一品鍋", meal: "dinner", price: "normal", hint: "吃涼麵" },
  { name: "小樹", meal: "dinner", price: "normal", hint: "開到11點要吃要快" },
  { name: "味道關東煮", meal: "dinner", price: "normal", hint: "幸福套餐" },
  { name: "口福牛肉麵", meal: "dinner", price: "normal", hint: "抽到心服口服" },

  { name: "石頭", meal: "dinner", price: "luxury", hint: "吃肉吃到爽了" },     
  { name: "色鼎", meal: "dinner", price: "luxury", hint: "超頂" },

  { name: "大埔鐵板燒", meal: "dinner", price: "normal", hint: "老闆沒包手 差評" },
  { name: "麥當勞", meal: "lateNight", price: "normal", hint: "永支老麥!!" },
  { name: "絕佳時機", meal: "lateNight", price: "normal", hint: "要等 可以先打電話訂" },
  { name: "拿坡里", meal: "lateNight", price: "normal", hint: "有特價嗎?" },
  { name: "肯德基", meal: "lateNight", price: "normal", hint: "優惠券代碼多少?" },
  { name: "大塊炸機", meal: "lateNight", price: "normal", hint: "還是吃全家桶" },
  { name: "舞奇雞", meal: "lateNight", price: "normal", hint: "真的滿便宜 但味道還好" },
  

];

const customFoodStorageKey = "doraemonCustomFoods";
const removedFoodStorageKey = "doraemonRemovedFoods";
const defaultFoodVersionStorageKey = "doraemonDefaultFoodVersion";
const hero = document.querySelector(".hero");
const mascotButton = document.querySelector("#mascotButton");
const resetBtn = document.querySelector("#resetBtn");
const resultCard = document.querySelector("#resultCard");
const resultLabel = document.querySelector("#resultLabel");
const resultText = document.querySelector("#resultText");
const hintText = document.querySelector("#hintText");
const verdictText = document.querySelector("#verdictText");
const mascotImage = document.querySelector("#mascotImage");
const foodForm = document.querySelector("#foodForm");
const foodInput = document.querySelector("#foodInput");
const foodFormNote = document.querySelector("#foodFormNote");
const foodList = document.querySelector("#foodList");
const mealSelect = document.querySelector("#mealSelect");
const priceSelect = document.querySelector("#priceSelect");
const filterButtons = document.querySelectorAll(".filter-button");

const pocketGif = "assets/掏口袋.gif";
const eatingGif = "assets/吃飯.gif";
const spinSound = new Audio("assets/轉盤音效.mp3");
const finishSound = new Audio("assets/結束音效.mp3");
spinSound.preload = "auto";
spinSound.loop = true;
finishSound.preload = "auto";

let customFoods = loadCustomFoods();
let removedFoodNames = loadRemovedFoodNames();
let foods = [];
let activeMeals = Object.keys(mealLabels);
let activePrices = Object.keys(priceLabels);
let lastPick = null;
let selectedOnly = false;
let drawTimer = null;
let finishTimer = null;

syncFoods();
syncFilterButtons();

function normalizeFood(food) {
  return {
    name: food.name.trim(),
    meal: mealLabels[food.meal] ? food.meal : "dinner",
    price: priceLabels[food.price] ? food.price : "budget",
    hint: food.hint || "你自己放進口袋的選項，命運已經收到了。"
  };
}

function loadCustomFoods() {
  try {
    const savedFoods = JSON.parse(localStorage.getItem(customFoodStorageKey) || "[]");
    if (!Array.isArray(savedFoods)) {
      return [];
    }

    return savedFoods
      .filter((food) => typeof food?.name === "string")
      .map(normalizeFood)
      .filter((food) => food.name);
  } catch {
    return [];
  }
}

function loadRemovedFoodNames() {
  try {
    const defaultFoodVersion = defaultFoods.map((food) => food.name).join("|");
    const savedDefaultFoodVersion = localStorage.getItem(defaultFoodVersionStorageKey);

    if (savedDefaultFoodVersion !== defaultFoodVersion) {
      localStorage.setItem(defaultFoodVersionStorageKey, defaultFoodVersion);
      localStorage.removeItem(removedFoodStorageKey);
      return [];
    }

    const savedNames = JSON.parse(localStorage.getItem(removedFoodStorageKey) || "[]");
    if (!Array.isArray(savedNames)) {
      return [];
    }

    return savedNames.filter((name) => typeof name === "string" && name.trim());
  } catch {
    return [];
  }
}

function saveCustomFoods() {
  try {
    localStorage.setItem(customFoodStorageKey, JSON.stringify(customFoods));
  } catch {
    setFormNote("瀏覽器沒有允許儲存，但這次仍會加入。");
  }
}

function saveRemovedFoodNames() {
  try {
    localStorage.setItem(removedFoodStorageKey, JSON.stringify(removedFoodNames));
  } catch {
    setFormNote("瀏覽器沒有允許儲存，但這次仍會移除。");
  }
}

function syncFoods() {
  foods = [...defaultFoods, ...customFoods].filter((food) => !removedFoodNames.includes(food.name));
}

function getFilteredFoods() {
  return foods.filter((food) => {
    const mealMatched = activeMeals.includes(food.meal);
    const priceMatched = activePrices.includes(food.price);
    return mealMatched && priceMatched;
  });
}

function setMascot(src, alt) {
  mascotImage.src = src;
  mascotImage.alt = alt;
}

function playSound(sound) {
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

function stopSound(sound) {
  sound.pause();
  sound.currentTime = 0;
}

function setFormNote(message, shouldReset = true) {
  foodFormNote.textContent = message;

  if (!shouldReset) {
    return;
  }

  window.setTimeout(renderCountNote, 1800);
}

function renderCountNote() {
  const countText = document.createElement("span");
  countText.id = "foodCount";
  countText.textContent = getFilteredFoods().length;

  foodFormNote.replaceChildren("目前篩選到 ", countText, ` 個選項，共 ${foods.length} 個。`);
}

function renderFoodList() {
  const filteredFoods = getFilteredFoods();
  const displayFoods = selectedOnly && lastPick ? [lastPick] : filteredFoods;
  foodList.replaceChildren();
  const orbitWidth = hero.clientWidth || 360;
  const radiusX = Math.min(orbitWidth * 0.46, 242);
  const radiusY = Math.min(orbitWidth * 0.36, 188);

  displayFoods.forEach((food, index) => {
    const angle = selectedOnly ? -Math.PI / 2 : (index / displayFoods.length) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radiusX;
    const verticalNudge = selectedOnly ? 0 : 8;
    const y = selectedOnly ? Math.min(radiusY * 0.74, 138) : Math.sin(angle) * radiusY + verticalNudge;
    const chip = document.createElement("span");
    chip.className = selectedOnly ? "food-chip selected-chip" : "food-chip";
    chip.dataset.price = food.price;
    chip.style.setProperty("--x", `${x}px`);
    chip.style.setProperty("--y", `${y}px`);
    chip.style.setProperty("--delay", `${index * 55}ms`);

    const chipText = document.createElement("span");
    chipText.textContent = food.name;

    const meta = document.createElement("small");
    meta.textContent = `${mealLabels[food.meal]}・${priceLabels[food.price]}`;

    chip.append(chipText, meta);

    if (!selectedOnly) {
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "chip-remove";
      removeButton.setAttribute("aria-label", `移除${food.name}`);
      removeButton.dataset.food = food.name;
      removeButton.textContent = "×";
      chip.append(removeButton);
    }

    foodList.append(chip);
  });

  if (filteredFoods.length === 0 && !selectedOnly) {
    const emptyMessage = document.createElement("span");
    emptyMessage.className = "empty-chip";
    emptyMessage.style.setProperty("--x", "0px");
    emptyMessage.style.setProperty("--y", "-132px");
    emptyMessage.textContent = "這個分類還沒有餐點";
    foodList.append(emptyMessage);
  }

  renderCountNote();
  mascotButton.disabled = filteredFoods.length === 0;
}

function pickFood() {
  const filteredFoods = getFilteredFoods();
  if (filteredFoods.length === 1) {
    return filteredFoods[0];
  }

  let next = filteredFoods[Math.floor(Math.random() * filteredFoods.length)];
  while (next.name === lastPick?.name && filteredFoods.length > 1) {
    next = filteredFoods[Math.floor(Math.random() * filteredFoods.length)];
  }
  return next;
}

function addFood(event) {
  event.preventDefault();

  const name = foodInput.value.trim().replace(/\s+/g, " ");
  if (!name) {
    setFormNote("先輸入一個想吃的東西。");
    foodInput.focus();
    return;
  }

  if (foods.some((food) => food.name === name)) {
    setFormNote(`${name} 已經在口袋裡了。`);
    foodInput.select();
    return;
  }

  const newFood = normalizeFood({
    name,
    meal: mealSelect.value,
    price: priceSelect.value,
    hint: "你自己放進口袋的選項，命運已經收到了。"
  });

  customFoods.push(newFood);
  saveCustomFoods();
  syncFoods();
  selectedOnly = false;
  hero.classList.remove("is-result");
  activeMeals = [newFood.meal];
  activePrices = [newFood.price];
  syncFilterButtons();
  renderFoodList();
  clearDrawState();
  foodInput.value = "";
  setFormNote(`${name} 已加入${mealLabels[newFood.meal]}・${priceLabels[newFood.price]}。`);
}

function removeFood(event) {
  const removeButton = event.target.closest(".chip-remove");
  if (!removeButton) {
    return;
  }

  const name = removeButton.dataset.food;
  customFoods = customFoods.filter((food) => food.name !== name);
  if (defaultFoods.some((food) => food.name === name) && !removedFoodNames.includes(name)) {
    removedFoodNames.push(name);
  }
  saveCustomFoods();
  saveRemovedFoodNames();
  syncFoods();
  selectedOnly = false;
  hero.classList.remove("is-result");
  renderFoodList();
  clearDrawState();
  setFormNote(`${name} 已從口袋拿出來。`);
}

function syncFilterButtons() {
  const mealValues = Object.keys(mealLabels);
  const priceValues = Object.keys(priceLabels);

  filterButtons.forEach((button) => {
    let isActive = false;

    if (button.dataset.filter === "meal") {
      isActive = activeMeals.includes(button.dataset.value);
    }

    if (button.dataset.filter === "price") {
      isActive = activePrices.includes(button.dataset.value);
    }

    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function updateFilters(event) {
  const button = event.target.closest(".filter-button");
  if (!button) {
    return;
  }

  if (button.dataset.filter === "meal") {
    if (activeMeals.includes(button.dataset.value)) {
      activeMeals = activeMeals.filter((meal) => meal !== button.dataset.value);
    } else {
      activeMeals = [...activeMeals, button.dataset.value];
    }
  }

  if (button.dataset.filter === "price") {
    if (activePrices.includes(button.dataset.value)) {
      activePrices = activePrices.filter((price) => price !== button.dataset.value);
    } else {
      activePrices = [...activePrices, button.dataset.value];
    }
  }

  syncFilterButtons();
  selectedOnly = false;
  hero.classList.remove("is-result");
  renderFoodList();
  clearDrawState();
}

function draw() {
  const filteredFoods = getFilteredFoods();
  if (filteredFoods.length === 0) {
    setFormNote("這個分類還沒有餐點，先加一個吧。");
    foodInput.focus();
    return;
  }

  window.clearInterval(drawTimer);
  window.clearTimeout(finishTimer);
  stopSound(finishSound);
  playSound(spinSound);
  selectedOnly = false;
  renderFoodList();
  mascotButton.disabled = true;
  hero.classList.remove("is-drawing", "is-result");
  void hero.offsetWidth;
  hero.classList.add("is-drawing");
  resultCard.classList.add("is-drawing");
  verdictText.textContent = "";
  resultLabel.textContent = "正在抽今天的命運";
  resultText.textContent = "收進口袋";
  hintText.textContent = "選項正在往百寶袋跑...";
  setMascot(pocketGif, "哆啦A夢正在從口袋找今天要吃的餐點");

  let tick = 0;
  drawTimer = window.setInterval(() => {
    const preview = filteredFoods[tick % filteredFoods.length];
    resultText.textContent = preview.name;
    hintText.textContent = `${mealLabels[preview.meal]}・${priceLabels[preview.price]}`;
    tick += 1;
  }, 90);

  const revealDelay = Math.max(2800, filteredFoods.length * 75 + 1500);

  finishTimer = window.setTimeout(() => {
    window.clearInterval(drawTimer);
    stopSound(spinSound);
    playSound(finishSound);
    lastPick = pickFood();
    resultText.textContent = lastPick.name;
    hintText.textContent = `${mealLabels[lastPick.meal]}・${priceLabels[lastPick.price]}`;
    resultLabel.textContent = "今天就吃";
    mascotButton.disabled = false;
    selectedOnly = true;
    hero.classList.remove("is-drawing");
    hero.classList.add("is-result");
    resultCard.classList.remove("is-drawing");
    setMascot(eatingGif, `哆啦A夢正在吃${lastPick.name}`);
    const verdictLine = lastPick.price === "luxury" ? "吃那麼好!日子不過了?" : "確實該省省了";
    verdictText.innerHTML = `${verdictLine}<br>${lastPick.hint}`;
    renderFoodList();

    if (navigator.vibrate) {
      navigator.vibrate([28, 34, 28]);
    }
  }, revealDelay);
}

function reset() {
  restoreDefaults();
  clearDrawState();
}

function restoreDefaults() {
  customFoods = [];
  removedFoodNames = [];
  saveCustomFoods();
  saveRemovedFoodNames();
  syncFoods();
  activeMeals = Object.keys(mealLabels);
  activePrices = Object.keys(priceLabels);
  syncFilterButtons();
}

function clearDrawState() {
  window.clearInterval(drawTimer);
  window.clearTimeout(finishTimer);
  stopSound(spinSound);
  stopSound(finishSound);
  lastPick = null;
  selectedOnly = false;
  hero.classList.remove("is-drawing", "is-result");
  resultCard.classList.remove("is-drawing");
  renderFoodList();
  resultLabel.textContent = "";
  resultText.textContent = "";
  hintText.textContent = "";
  verdictText.textContent = "";
  mascotButton.disabled = getFilteredFoods().length === 0;
  setMascot(pocketGif, "哆啦A夢正在從口袋找今天要吃的餐點");
}

mascotButton.addEventListener("click", draw);
resetBtn.addEventListener("click", reset);
foodForm.addEventListener("submit", addFood);
foodList.addEventListener("click", removeFood);
document.querySelector(".filters").addEventListener("click", updateFilters);

renderFoodList();
