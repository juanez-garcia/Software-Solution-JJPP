let tutoresGlobal = [];

// VARIABLES GLOBALES PARA CALIFICAR
let GLOBAL_id_estudiante = null;
let GLOBAL_id_tutor = null;
let GLOBAL_id_reserva = null;


// ---------------------------
// Cargar tutores desde el backend
// ---------------------------
async function cargarTutores() {
  try {
    const res = await fetch("http://localhost:3000/tutores");
    const data = await res.json();

    tutoresGlobal = data;
    mostrarTutores(tutoresGlobal);
    llenarSelectTutores(tutoresGlobal);
    llenarSelectMaterias(tutoresGlobal);

  } catch (err) {
    console.error("Error cargando tutores:", err);
    alert("No se pudieron cargar los tutores");
  }
}

// ---------------------------
// 📌 Llenar lista visual de tutores
// ---------------------------
function mostrarTutores(lista) {
  const div = document.getElementById("tutors-list");
  div.innerHTML = "";

  if (lista.length === 0) {
    div.innerHTML = "<p>No hay tutores encontrados.</p>";
    return;
  }

  lista.forEach(t => {
    const item = document.createElement("div");
    item.classList.add("tutor-item");

    const tipo = t.tipo === "student_tutor" ? "Tutor Estudiante" : "Tutor Docente";
    const extra = t.Promedio ? `Promedio: ${t.Promedio}` : "";

    item.innerHTML = `
      <span class="tutor-type">${tipo}</span>
      <strong>${t.Nombre}</strong>
      <span>Materia: ${t.Materia}</span>
      ${extra ? `<span>${extra}</span>` : ""}
    `;

    div.appendChild(item);
  });
}

// ---------------------------
// 📌 Llenar el select de tutores (reserva)
// ---------------------------
function llenarSelectTutores(lista) {
  const select = document.getElementById("res-tutor");
  select.innerHTML = `<option value="">Selecciona un tutor</option>`;

  lista.forEach(t => {
    const option = document.createElement("option");
    option.value = t.id;

    if (t.tipo === "student_tutor") {
      option.textContent = `${t.Nombre} – ${t.Materia} (Prom: ${t.Promedio})`;
    } else {
      option.textContent = `${t.Nombre} – ${t.Materia} (Docente)`;
    }

    select.appendChild(option);
  });
}

// ---------------------------
// 📌 Llenar el select de asignaturas
// ---------------------------
function llenarSelectMaterias(lista) {
  const select = document.getElementById("subject-select");
  select.innerHTML = `<option value="">Selecciona una asignatura</option>`;

  const materias = [...new Set(lista.map(t => t.Materia))];

  materias.forEach(m => {
    const option = document.createElement("option");
    option.value = m;
    option.textContent = m;
    select.appendChild(option);
  });
}

// ---------------------------
// 📌 Aplicar filtros de busqueda
// ---------------------------
document.getElementById("btn-filter").addEventListener("click", () => {
  const texto = document.getElementById("search-subject").value.toLowerCase();
  const rol = document.getElementById("filter-role").value;
  const materiaSel = document.getElementById("subject-select").value;

  let filtrados = tutoresGlobal;

  if (texto !== "") {
    filtrados = filtrados.filter(t =>
      t.Materia.toLowerCase().includes(texto)
    );
  }

  if (rol !== "all") {
    filtrados = filtrados.filter(t =>
      rol === "student" ? t.tipo === "student_tutor" : t.tipo === "teacher_tutor"
    );
  }

  if (materiaSel !== "") {
    filtrados = filtrados.filter(t => t.Materia === materiaSel);
  }

  mostrarTutores(filtrados);
  llenarSelectTutores(filtrados);
});

// ---------------------------
// 📌 Inicialización
// ---------------------------
window.onload = () => {
  cargarTutores();
};


// -------------------------------------------------------
// 📌 Registrar una reserva
// -------------------------------------------------------
document.getElementById("btn-book").addEventListener("click", async () => {
  const fecha = document.getElementById("res-date").value;
  const hora = document.getElementById("res-time").value;
  const tutorNombre = document.getElementById("res-tutor").selectedOptions[0].textContent.split(" – ")[0];
  const estudianteNombre = localStorage.getItem("userName");
  const materia = document.getElementById("res-tutor").selectedOptions[0].textContent.split(" – ")[1].split(" ")[0];

  const data = {
    estudianteNombre,
    tutorNombre,
    materia,
    fecha,
    hora
  };

  try {
    const res = await fetch("http://localhost:3000/reservas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await res.json();

    if (res.ok) {
      alert("Reserva creada con éxito");
    } else {
      alert("No se pudo crear la reserva: " + result.message);
    }
  } catch (err) {
    alert("Error al intentar crear la reserva");
    console.error(err);
  }
});


//cargar calendario
async function cargarCalendario() {
  const estudianteNombre = localStorage.getItem("userName");

  if (!estudianteNombre) return;

  try {
    const res = await fetch(`http://localhost:3000/reservas/${estudianteNombre}`);
    const data = await res.json();

    const cont = document.getElementById("my-sessions");
    cont.innerHTML = "";

    if (data.length === 0) {
      cont.innerHTML = "<p>No tienes reservas registradas.</p>";
      return;
    }

    data.forEach(r => {

      console.log("Tutor ID real:", r);

      const item = document.createElement("div");
      item.classList.add("session-item");

      item.innerHTML = `
        <strong>${r.tutorNombre}</strong><br>
        <span>${r.materia}</span><br>
        <span>${r.fecha} – ${r.hora}</span><br>

        <button class="btn-small" onclick="abrirCalificar(${r.id_tutor}, ${r.id})">
          Calificar
        </button>
      `;


      cont.appendChild(item);
    });

  } catch (err) {
    console.error("Error cargando calendario:", err);
  }
}

document.getElementById("btn-view-calendar")
  .addEventListener("click", cargarCalendario);

// cargar calendario al iniciar
window.onload = () => {
  cargarTutores();
  cargarCalendario();
};

// Abrir modal
function abrirCalificar(id_tutor, id_reserva) {
  GLOBAL_id_tutor = id_tutor;
  GLOBAL_id_reserva = id_reserva;
  GLOBAL_id_estudiante = localStorage.getItem("id_usuario");

  console.log("Tutor:", GLOBAL_id_tutor);
  console.log("Reserva:", GLOBAL_id_reserva);
  console.log("Estudiante:", GLOBAL_id_estudiante);

  document.getElementById("modalCalificar").classList.remove("hidden");
}


// Cerrar modal
function cerrarCalificar() {
  document.getElementById("modalCalificar").classList.add("hidden");
  document.getElementById("califValor").value = 5;
  document.getElementById("califComentario").value = "";
}

// Enviar calificación
async function enviarCalificacion() {

  const calif = document.getElementById("califValor").value;
  const comentario = document.getElementById("califComentario").value.trim();

  // VALIDACIÓN
  if (!GLOBAL_id_tutor || !GLOBAL_id_reserva || !GLOBAL_id_estudiante) {
    alert("❌ Error: faltan datos para enviar la calificación.");
    return;
  }

  const data = {
    id_tutor: GLOBAL_id_tutor,
    id_reserva: GLOBAL_id_reserva,
    id_estudiante: GLOBAL_id_estudiante,
    calificacion: calif,
    comentario: comentario
  };

  console.log("Datos enviados:", data);

  const res = await fetch("http://localhost:3000/calificaciones", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  const info = await res.json();

  alert(info.message);
  cerrarCalificar();
}


