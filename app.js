// =============================
// Firebase 設定
// =============================
const firebaseConfig = {
  apiKey: "AIzaSyCkzIDMtm8HI2Q3VGG7wkV7gybVNL_4Uc4",
  authDomain: "workout-app-78f56.firebaseapp.com",
  projectId: "workout-app-78f56",
  storageBucket: "workout-app-78f56.firebasestorage.app",
  messagingSenderId: "595564480460",
  appId: "1:595564480460:web:0f3c631dae1719dc567f69",
};

// Firebase 初期化
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// 匿名ログイン
firebase.auth().signInAnonymously()
  .then(() => {
    console.log("匿名ログイン成功");
    loadThisWeek();
  })
  .catch(err => console.error("ログインエラー:", err));

// =============================
// DOM取得
// =============================
const exerciseSelect = document.getElementById("exercise-select");
const musclesSelect = document.getElementById("muscles-select"); // ←ダイヤル式用
const weightInput = document.getElementById("weight-input");
const repsInput = document.getElementById("reps-input");
const setsInput = document.getElementById("sets-input");
const saveBtn = document.getElementById("save-btn");
const historyList = document.getElementById("history-list");

// =============================
// 種目リスト
// =============================
let exercises = [
  { name: "ベンチプレス", muscles: ["胸部","三角筋","上腕二頭筋","上腕三頭筋","前腕部"] },
  { name: "スクワット", muscles: ["腿部","臀筋"] },
  { name: "デッドリフト", muscles: ["背中","腿部","臀筋","三角筋","前腕部"] },
  { name: "ケーブルマシン", muscles: ["胸部","背中","三角筋","上腕二頭筋","上腕三頭筋","腹筋"] },
  { name: "ダンベル", muscles: ["胸部","腿筋","三角筋","上腕二頭筋","上腕三頭筋","前腕部","腹筋"] }
];

if(localStorage.getItem("exercises")) {
  exercises = JSON.parse(localStorage.getItem("exercises"));
}

// 種目セレクトに反映
function renderExercises() {
  exerciseSelect.innerHTML = "";
  exercises.forEach(e => {
    const option = document.createElement("option");
    option.value = e.name;
    option.textContent = e.name;
    exerciseSelect.appendChild(option);
  });
}
renderExercises();

// =============================
// 部位ダイヤル式セレクト描画
// =============================
function renderMuscles(selectedExerciseName) {
  musclesSelect.innerHTML = "";
  const exercise = exercises.find(e => e.name === selectedExerciseName);
  if(!exercise) return;

  exercise.muscles.forEach(muscle => {
    const option = document.createElement("option");
    option.value = muscle;
    option.textContent = muscle;
    musclesSelect.appendChild(option);
  });
}

// 初期表示
renderMuscles(exerciseSelect.value);

// 種目変更時
exerciseSelect.addEventListener("change", () => {
  renderMuscles(exerciseSelect.value);
});

// =============================
// 保存処理
// =============================
saveBtn.addEventListener("click", async () => {
  const exerciseName = exerciseSelect.value;
  const selectedMuscle = musclesSelect.value; // 選択された部位

  const weight = Number(weightInput.value);
  const reps = Number(repsInput.value);
  const sets = Number(setsInput.value);

  if(!weight || !reps || !sets){
    alert("すべて入力してください");
    return;
  }

  const today = new Date();
  const dateStr = today.toISOString().split("T")[0];

  await db.collection("workouts").add({
    exercise: exerciseName,
    muscles: [selectedMuscle], // 配列で保存
    weight,
    reps,
    sets,
    date: dateStr,
    timestamp: Date.now()
  });

  alert("保存しました");

  weightInput.value = "";
  repsInput.value = "";
  setsInput.value = "";

  loadThisWeek();
});

// =============================
// 今週の履歴取得
// =============================
async function loadThisWeek() {
  historyList.innerHTML = "";

  const now = new Date();
  const weekStart = new Date();
  weekStart.setDate(now.getDate() - now.getDay());
  const startTimestamp = weekStart.setHours(0,0,0,0);

  const querySnapshot = await db
    .collection("workouts")
    .where("timestamp", ">=", startTimestamp)
    .orderBy("timestamp","desc")
    .get();

  querySnapshot.forEach(doc => {
    const data = doc.data();
    const div = document.createElement("div");
    div.classList.add("history-item");
    div.innerHTML = `
      <strong>${data.exercise}</strong>（${data.muscles.join(",")}）<br>
      重量: ${data.weight}kg / 回数: ${data.reps}回 / セット: ${data.sets}セット<br>
      日付: ${data.date}
    `;
    historyList.appendChild(div);
  });
}
