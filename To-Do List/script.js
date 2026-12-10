let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Page Switching + Colour Change
document.querySelectorAll(".nav-btn").forEach(btn=>{
  btn.addEventListener("click",()=>{
    document.querySelectorAll(".nav-btn").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
    document.getElementById(btn.dataset.page).classList.add("active");

    // Yahan se colour change hoga
    document.body.setAttribute("data-theme", btn.dataset.page);
  });
});

// Dark Mode
document.getElementById("darkBtn").addEventListener("click",()=>{
  document.body.classList.toggle("dark");
});

// Add Task
document.getElementById("addBtn").addEventListener("click",()=>{
  let text = document.getElementById("taskInput").value.trim();
  if(!text) return alert("Pehle kaam likho!");
  let task = {
    id: Date.now(),
    text: text,
    category: document.getElementById("category").value,
    priority: document.getElementById("priority").value,
    date: document.getElementById("taskDate").value || "Today",
    done: false
  };
  tasks.push(task);
  saveAndRender();
  document.getElementById("taskInput").value = "";
});

function saveAndRender(){
  localStorage.setItem("tasks", JSON.stringify(tasks));
  render();
}

function render(){
  let search = document.getElementById("searchInput").value.toLowerCase();
  let filter = document.getElementById("filter").value;
  let list = document.getElementById("taskList");
  let compList = document.getElementById("completedList");
  let priList = document.getElementById("priorityList");
  list.innerHTML=""; compList.innerHTML=""; priList.innerHTML="";

  let pending = tasks.filter(t=>!t.done);
  let done = tasks.filter(t=>t.done);

  document.getElementById("totalTasks").innerText = tasks.length;
  document.getElementById("pendingTasks").innerText = pending.length;
  document.getElementById("doneTasks").innerText = done.length;
  let percent = tasks.length ? Math.round((done.length/tasks.length)*100) : 0;
  document.getElementById("progressText").innerText = percent + "%";
  document.getElementById("progressFill").style.width = percent + "%";

  tasks.forEach(t=>{
    if(t.text.toLowerCase().includes(search)==false) return;
    if(filter!=="All" && t.priority!==filter && t.category!==filter) return;
    let li = document.createElement("li");
    li.className = "task" + (t.done ? " done" : "");
    li.innerHTML = `<div><b>${t.text}</b><br><small>${t.category} • ${t.priority} • ${t.date}</small> <span class="badge">${t.category}</span></div>
    <div><button class="btn complete" onclick="toggleTask(${t.id})">✓</button>
    <button class="btn del" onclick="deleteTask(${t.id})">🗑️</button></div>`;
    if(t.done) compList.appendChild(li);
    else list.appendChild(li);
    if(t.priority==="High" && !t.done){
      let p = li.cloneNode(true);
      priList.appendChild(p);
    }
  });

  // Calendar
  let cal = document.getElementById("calendarBox");
  cal.innerHTML="";
  for(let i=1;i<=30;i++){
    let d=document.createElement("div");
    d.className="cal-day";
    let has = tasks.some(t=>t.date.includes("-"+String(i).padStart(2,'0')));
    if(has) d.classList.add("has-task");
    d.innerText=i;
    cal.appendChild(d);
  }
}

function toggleTask(id){
  let t = tasks.find(x=>x.id===id);
  t.done = !t.done;
  saveAndRender();
}
function deleteTask(id){
  tasks = tasks.filter(x=>x.id!==id);
  saveAndRender();
}

document.getElementById("searchInput").addEventListener("input",render);
document.getElementById("filter").addEventListener("change",render);
render();
