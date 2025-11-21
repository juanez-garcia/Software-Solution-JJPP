// --- LÓGICA APP ---
if (document.body.contains(document.querySelector("main"))) {
  const db = loadData();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const tutorList = document.getElementById("tutor-list");
  const resTutor = document.getElementById("res-tutor");
  const mySessions = document.getElementById("my-sessions");
  const historyDiv = document.getElementById("history");
  const subjectSelect = document.getElementById("subject-select");

  const subjects = ["Matemáticas", "Física", "Programación", "Herramientas", "Inglés"];
  subjectSelect.innerHTML = subjects.map(s => `<option>${s}</option>`).join("");

  function renderTutors(filterRole = "all", search = "") {
    tutorList.innerHTML = "";
    resTutor.innerHTML = "";
    db.users
      .filter(u => u.role.startsWith("tutor"))
      .filter(u => filterRole === "all" || u.role.includes(filterRole))
      .filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || search === "")
      .forEach(u => {
        const card = document.createElement("div");
        card.className = "tutor-card";
        card.innerHTML = `
          <strong>${u.name}</strong><br/>
          Rol: ${u.role}<br/>
          GPA: ${u.gpa || "-"}<br/>
          Tutorías ${u.free ? "gratuitas" : "pagas"}
        `;
        tutorList.appendChild(card);
        resTutor.innerHTML += `<option value="${u.email}">${u.name}</option>`;
      });
  }
  renderTutors();

  document.getElementById("btn-filter").onclick = () => {
    const search = document.getElementById("search-subject").value;
    const role = document.getElementById("filter-role").value;
    renderTutors(role, search);
  };

  document.getElementById("btn-book").onclick = () => {
    const date = document.getElementById("res-date").value;
    const time = document.getElementById("res-time").value;
    const tutorEmail = document.getElementById("res-tutor").value;

    if (!date || !time || !tutorEmail) {
      alert("Completa todos los campos.");
      return;
    }

    const tutor = db.users.find(u => u.email === tutorEmail);
    db.sessions.push({
      student: currentUser.email,
      tutor: tutor.email,
      date,
      time,
      subject: subjectSelect.value,
      feedback: null
    });
    saveData(db);
    alert("Tutoría reservada");
    renderMySessions();
    renderAdmin();
  };

  function renderMySessions() {
    mySessions.innerHTML = "";
    db.sessions
      .filter(s => s.student === currentUser.email)
      .forEach(s => {
        const div = document.createElement("div");
        div.textContent = `${s.date} ${s.time} con ${s.tutor} (${s.subject})`;
        mySessions.appendChild(div);
      });
  }
  renderMySessions();

  function renderHistory() {
    historyDiv.innerHTML = "";
    db.sessions
      .filter(s => s.student === currentUser.email)
      .forEach((s, idx) => {
        const div = document.createElement("div");
        div.innerHTML = `
          <span>${s.date} ${s.time} - ${s.subject} con ${s.tutor}</span>
          <br/>Calificación: ${s.feedback || "Pendiente"}
          <button onclick="addFeedback(${idx})">Calificar</button>
        `;
        historyDiv.appendChild(div);
      });
  }
  window.addFeedback = function (idx) {
    const score = prompt("Deja tu calificación (1-5)");
    if (score) {
      db.sessions[idx].feedback = score;
      saveData(db);
      renderHistory();
    }
  };
  renderHistory();

  function renderAdmin() {
    document.getElementById("stat-tutors").textContent =
      db.users.filter(u => u.role.startsWith("tutor")).length;
    document.getElementById("stat-students").textContent =
      db.users.filter(u => u.role === "student").length;
    document.getElementById("stat-sessions").textContent = db.sessions.length;

    const tbodyUsers = document.querySelector("#admin-users tbody");
    const tbodySessions = document.querySelector("#admin-sessions tbody");
    tbodyUsers.innerHTML = "";
    tbodySessions.innerHTML = "";

    db.users.forEach(u => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${u.name}</td><td>${u.role}</td><td>${u.gpa || "-"}</td><td>${u.free}</td>`;
      tbodyUsers.appendChild(tr);
    });

    db.sessions.forEach(s => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${s.student}</td><td>${s.tutor}</td><td>${s.date}</td><td>${s.time}</td>`;
      tbodySessions.appendChild(tr);
    });
  }
  renderAdmin();

  const adminModal = document.getElementById("modal-admin");
  document.addEventListener("keydown", e => {
    if (e.key === "a" && e.ctrlKey) {
      adminModal.style.display = "flex";
    }
  });
  document.getElementById("admin-close").onclick = () => {
    adminModal.style.display = "none";
  };
}
