// ===============================
// VARIABLES GLOBALES
// ===============================
let pagina = 1;
let limite = 10;
let search = "";

let editId = null;
let editTipo = null;

// ===============================
// CARGAR TABLAS
// ===============================
async function cargarTutores() {
  const res = await fetch(`http://localhost:3000/admin/tutors?pagina=${pagina}&limite=${limite}&search=${search}`);
  const data = await res.json();

  pintarTabla(data.tutoresEstudiantes, "tableEstu");
  pintarTabla(data.tutoresDocentes, "tableDoc");

  document.getElementById("pageInfo").textContent = `Página ${pagina}`;
}

// ===============================
// PINTAR TABLA
// ===============================
function pintarTabla(lista, tableId) {
  const tbody = document.querySelector(`#${tableId} tbody`);
  tbody.innerHTML = "";

  lista.forEach(tutor => {
    const tr = document.createElement("tr");

    if (tableId === "tableEstu") {
      tr.innerHTML = `
        <td>${tutor.id_tutor_estu}</td>
        <td>${tutor.Nombre}</td>
        <td>${tutor.Correo}</td>
        <td>${tutor.Promedio}</td>
        <td>${tutor.Materia}</td>
        <td>${tutor.Gratuito ? "Sí" : "No"}</td>
        <td>
          <button onclick="editarTutor(${tutor.id_tutor_estu}, 'estudiante')">✏️</button>
          <button onclick="eliminarTutor(${tutor.id_tutor_estu}, 'estudiante')">🗑</button>
        </td>
      `;
    } else {
      tr.innerHTML = `
        <td>${tutor.id_tutor_docente}</td>
        <td>${tutor.Nombre}</td>
        <td>${tutor.Correo}</td>
        <td>${tutor.Materia}</td>
        <td>${tutor.Gratuito ? "Sí" : "No"}</td>
        <td>
          <button onclick="editarTutor(${tutor.id_tutor_docente}, 'docente')">✏️</button>
          <button onclick="eliminarTutor(${tutor.id_tutor_docente}, 'docente')">🗑</button>
        </td>
      `;
    }

    tbody.appendChild(tr);
  });
}

// ===============================
// BOTONES DE PAGINACIÓN
// ===============================
document.getElementById("nextPage").onclick = () => {
  pagina++;
  cargarTutores();
};

document.getElementById("prevPage").onclick = () => {
  if (pagina > 1) pagina--;
  cargarTutores();
};

// ===============================
// BUSCADOR Y LIMITE
// ===============================
document.getElementById("search").oninput = e => {
  search = e.target.value;
  pagina = 1;
  cargarTutores();
};

document.getElementById("pageSize").onchange = e => {
  limite = parseInt(e.target.value);
  cargarTutores();
};

// ===============================
// MODAL
// ===============================
const modal = document.getElementById("modal");
const btnAdd = document.getElementById("btn-add");
const btnCancel = document.getElementById("modal-cancel");
const btnSave = document.getElementById("modal-save");

btnAdd.onclick = () => {
  editId = null;
  editTipo = null;

  document.getElementById("modal-title").textContent = "Nuevo tutor";
  limpiarModal();
  modal.style.display = "flex";
};

btnCancel.onclick = () => modal.style.display = "none";

function limpiarModal() {
  document.getElementById("input-type").value = "estudiante";
  document.getElementById("input-name").value = "";
  document.getElementById("input-email").value = "";
  document.getElementById("input-materia").value = "";
  document.getElementById("input-promedio").value = "";
  document.getElementById("input-free").value = "1";
}

// ===============================
// GUARDAR (CREAR / EDITAR)
// ===============================
btnSave.onclick = async () => {
  const tipo = document.getElementById("input-type").value;
  const Nombre = document.getElementById("input-name").value;
  const Correo = document.getElementById("input-email").value;
  const Materia = document.getElementById("input-materia").value;
  const Promedio = document.getElementById("input-promedio").value;
  const Gratuito = document.getElementById("input-free").value;

  const data = { Nombre, Correo, Materia, Gratuito };

  if (tipo === "estudiante") {
    data.Promedio = Promedio;
  }

  let url = `http://localhost:3000/admin/tutors/${tipo}`;
  let method = "POST";

  if (editId !== null) {
    url += `/${editId}`;
    method = "PUT";
  }

  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  modal.style.display = "none";
  cargarTutores();
};

// ===============================
// EDITAR
// ===============================
async function editarTutor(id, tipo) {
  editId = id;
  editTipo = tipo;

  const res = await fetch(`http://localhost:3000/admin/tutors/${tipo}/${id}`);
  const tutor = await res.json();

  document.getElementById("modal-title").textContent = "Editar tutor";
  modal.style.display = "flex";

  document.getElementById("input-type").value = tipo;
  document.getElementById("input-name").value = tutor.Nombre;
  document.getElementById("input-email").value = tutor.Correo;
  document.getElementById("input-materia").value = tutor.Materia;
  document.getElementById("input-free").value = tutor.Gratuito ? "1" : "0";

  if (tipo === "estudiante") {
    document.getElementById("input-promedio").value = tutor.Promedio;
  } else {
    document.getElementById("input-promedio").value = "";
  }
}

// ===============================
// ELIMINAR
// ===============================
async function eliminarTutor(id, tipo) {
  if (!confirm("¿Eliminar este tutor?")) return;

  await fetch(`http://localhost:3000/admin/tutors/${tipo}/${id}`, { method: "DELETE" });
  cargarTutores();
}

// ===============================
// INICIO
// ===============================
window.onload = cargarTutores;
