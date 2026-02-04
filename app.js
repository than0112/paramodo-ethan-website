const DEFAULT_WORK = 25;
const DEFAULT_BREAK = 5;
const STATE_KEY = "pomodoro_state";
const TASK_KEY = "pomodoro_tasks";

const elements = {
  modeLabel: document.getElementById("modeLabel"),
  timerDisplay: document.getElementById("timerDisplay"),
  timerHint: document.getElementById("timerHint"),
  startBtn: document.getElementById("startBtn"),
  pauseBtn: document.getElementById("pauseBtn"),
  resetBtn: document.getElementById("resetBtn"),
  modeToggle: document.getElementById("modeToggle"),
  workMinutes: document.getElementById("workMinutes"),
  breakMinutes: document.getElementById("breakMinutes"),
  quickStart: document.getElementById("quickStart"),
  quickPause: document.getElementById("quickPause"),
  quickSwitch: document.getElementById("quickSwitch"),
  taskForm: document.getElementById("taskForm"),
  taskTitle: document.getElementById("taskTitle"),
  taskCategory: document.getElementById("taskCategory"),
  taskList: document.getElementById("taskList"),
  categoryFilter: document.getElementById("categoryFilter"),
  footerDate: document.getElementById("footerDate"),
};

let timerState = {
  workMinutes: DEFAULT_WORK,
  breakMinutes: DEFAULT_BREAK,
  mode: "work",
  timeLeft: DEFAULT_WORK * 60,
};

let timerId = null;
let tasks = [];
let activeCategory = "全部";

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const saveState = () => {
  localStorage.setItem(STATE_KEY, JSON.stringify(timerState));
  localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
};

const loadState = () => {
  const storedState = localStorage.getItem(STATE_KEY);
  const storedTasks = localStorage.getItem(TASK_KEY);

  if (storedState) {
    try {
      const parsed = JSON.parse(storedState);
      timerState = {
        workMinutes: Number(parsed.workMinutes) || DEFAULT_WORK,
        breakMinutes: Number(parsed.breakMinutes) || DEFAULT_BREAK,
        mode: parsed.mode === "break" ? "break" : "work",
        timeLeft: Number(parsed.timeLeft) || DEFAULT_WORK * 60,
      };
    } catch (error) {
      timerState = {
        workMinutes: DEFAULT_WORK,
        breakMinutes: DEFAULT_BREAK,
        mode: "work",
        timeLeft: DEFAULT_WORK * 60,
      };
    }
  }

  if (storedTasks) {
    try {
      tasks = JSON.parse(storedTasks) || [];
    } catch (error) {
      tasks = [];
    }
  }
};

const updateDisplay = () => {
  elements.modeLabel.textContent = timerState.mode === "work" ? "工作" : "休息";
  elements.timerDisplay.textContent = formatTime(timerState.timeLeft);
  elements.workMinutes.value = timerState.workMinutes;
  elements.breakMinutes.value = timerState.breakMinutes;
};

const updateHint = (message) => {
  elements.timerHint.textContent = message;
};

const resetTimer = () => {
  timerState.timeLeft =
    (timerState.mode === "work" ? timerState.workMinutes : timerState.breakMinutes) * 60;
  updateDisplay();
  saveState();
};

const switchMode = () => {
  timerState.mode = timerState.mode === "work" ? "break" : "work";
  resetTimer();
  updateHint(timerState.mode === "work" ? "回到工作節奏。" : "休息一下，補充能量。");
};

const tick = () => {
  if (timerState.timeLeft > 0) {
    timerState.timeLeft -= 1;
    updateDisplay();
    saveState();
  } else {
    switchMode();
    updateHint("時間到，自動切換模式！");
  }
};

const startTimer = () => {
  if (timerId) return;
  timerId = setInterval(tick, 1000);
  updateHint("專注中，保持節奏。");
};

const pauseTimer = () => {
  if (!timerId) return;
  clearInterval(timerId);
  timerId = null;
  updateHint("已暫停，需要時再開始。");
};

const handleMinuteChange = () => {
  const workVal = Number(elements.workMinutes.value);
  const breakVal = Number(elements.breakMinutes.value);

  if (workVal <= 0 || breakVal <= 0 || Number.isNaN(workVal) || Number.isNaN(breakVal)) {
    updateHint("請輸入有效的分鐘數。已回復預設值。");
    timerState.workMinutes = DEFAULT_WORK;
    timerState.breakMinutes = DEFAULT_BREAK;
  } else {
    timerState.workMinutes = workVal;
    timerState.breakMinutes = breakVal;
  }

  resetTimer();
};

const renderTasks = () => {
  elements.taskList.innerHTML = "";

  const filtered = activeCategory === "全部"
    ? tasks
    : tasks.filter((task) => task.category === activeCategory);

  if (filtered.length === 0) {
    const empty = document.createElement("li");
    empty.className = "task-item";
    empty.textContent = "目前沒有任務，新增一個吧。";
    elements.taskList.appendChild(empty);
    return;
  }

  filtered.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item ${task.completed ? "completed" : ""}`;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const category = document.createElement("span");
    category.className = "task-category";
    category.textContent = task.category || "未分類";

    meta.appendChild(title);
    meta.appendChild(category);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveState();
      renderTasks();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn ghost small";
    deleteBtn.textContent = "刪除";
    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveState();
      renderTasks();
      renderFilters();
    });

    actions.appendChild(checkbox);
    actions.appendChild(deleteBtn);

    item.appendChild(meta);
    item.appendChild(actions);

    elements.taskList.appendChild(item);
  });
};

const renderFilters = () => {
  const categories = ["全部", ...new Set(tasks.map((task) => task.category || "未分類"))];

  elements.categoryFilter.innerHTML = "";
  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    elements.categoryFilter.appendChild(option);
  });

  if (!categories.includes(activeCategory)) {
    activeCategory = "全部";
  }

  elements.categoryFilter.value = activeCategory;
};

const addTask = (title, category) => {
  const trimmedTitle = title.trim();
  const trimmedCategory = category.trim() || "未分類";
  if (!trimmedTitle) return;

  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: trimmedTitle,
    category: trimmedCategory,
    completed: false,
  });

  saveState();
  renderFilters();
  renderTasks();
};

const updateFooterDate = () => {
  if (!elements.footerDate) return;
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  elements.footerDate.textContent = `© ${year} Ethan · ${year}-${month}-${day}`;
};

const bindEvents = () => {
  elements.startBtn.addEventListener("click", startTimer);
  elements.pauseBtn.addEventListener("click", pauseTimer);
  elements.resetBtn.addEventListener("click", resetTimer);
  elements.modeToggle.addEventListener("click", switchMode);
  elements.quickStart.addEventListener("click", startTimer);
  elements.quickPause.addEventListener("click", pauseTimer);
  elements.quickSwitch.addEventListener("click", switchMode);

  elements.workMinutes.addEventListener("change", handleMinuteChange);
  elements.breakMinutes.addEventListener("change", handleMinuteChange);

  elements.taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(elements.taskTitle.value, elements.taskCategory.value);
    elements.taskForm.reset();
  });

  elements.categoryFilter.addEventListener("change", (event) => {
    activeCategory = event.target.value;
    renderTasks();
  });
};

const init = () => {
  loadState();
  updateDisplay();
  renderFilters();
  renderTasks();
  updateFooterDate();
  bindEvents();
};

init();
