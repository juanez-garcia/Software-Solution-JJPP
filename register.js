// --- REGISTRO ---
const roleSelect = document.getElementById("reg-role");
const gpaContainer = document.getElementById("gpa-container");
const subjectContainer = document.getElementById("subject-container");

function updateFields() {
  const role = roleSelect.value;

  if (role === "student") {
    gpaContainer.style.display = "none";
    subjectContainer.style.display = "none";
  } 
  else if (role === "tutor_student") {
    gpaContainer.style.display = "block";
    subjectContainer.style.display = "block";
  } 
  else if (role === "tutor_teacher") {
    gpaContainer.style.display = "none";
    subjectContainer.style.display = "block";
  }
}

// Ejecutar al cargar y cuando cambie
roleSelect.addEventListener("change", updateFields);
updateFields();

const regBtn = document.getElementById("btn-register") || document.getElementById("reg-confirm");
if (regBtn) {
  regBtn.onclick = () => {
    const db = loadData();
    const role = document.getElementById("reg-role").value;

    const user = {
      name: document.getElementById("reg-name").value,
      email: document.getElementById("reg-email").value,
      pass: document.getElementById("reg-pass").value,
      role: role,
      free: document.getElementById("reg-free").checked
    };

    if (role === "tutor_student") {
      user.gpa = document.getElementById("reg-gpa").value;
      user.subject = document.getElementById("reg-subject").value;

      if (parseFloat(user.gpa) < 3.5) {
        alert("El promedio mínimo para ser tutor estudiante es 3.5");
        return;
      }
    } else if (role === "tutor_teacher") {
      user.subject = document.getElementById("reg-subject").value;
    }

    db.users.push(user);
    saveData(db);
    alert("Usuario registrado. Ahora inicia sesión.");
    window.location.href = "login.html";
  };
}
