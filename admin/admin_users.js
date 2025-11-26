// Lógica CRUD para /admin/estudiantes
const API_BASE = "http://localhost:3000/admin"; // ajusta si tu servidor usa otro prefijo

// Elementos
const tableBody = document.querySelector("#students-table tbody");
const searchInput = document.getElementById("search");
const pageSizeSelect = document.getElementById("pageSize");
const prevBtn = document.getElementById("prevPage");
const nextBtn = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");
const btnAdd = document.getElementById("btn-add");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const inputName = document.getElementById("input-name");
const inputEmail = document.getElementById("input-email");
const inputPass = document.getElementById("input-pass");
const btnSave = document.getElementById("modal-save");
const btnCancel = document.getElementById("modal-cancel");

let students = []; // datos cargados
let page = 1;
let pageSize = parseInt(pageSizeSelect.value);
let editingId = null;

// ------ Fetch lista estudiantes ------
async function loadStudents() {
  try {
    const res = await fetch(`${API_BASE}/estudiantes`);
    if (!res.ok) throw new Error("Error cargando estudiantes");
    students = await res.json();
    page = 1;
    renderTable();
  } catch (err) {
    console.error(err);
    alert("No se pudieron cargar los estudiantes.");
  }
}

// ------ Render tabla con paginación y filtros ------
function renderTable() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = students.filter(s =>
    s.Nombre.toLowerCase().includes(q) || s.Correo.toLowerCase().includes(q)
  );

  pageSize = parseInt(pageSizeSelect.value);
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (page > pages) page = pages;

  const start = (page - 1) * pageSize;
  const pageItems = filtered.slice(start, start + pageSize);

  tableBody.innerHTML = "";
  pageItems.forEach(s => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.id_estudiante ?? s.id ?? ""}</td>
      <td>${escapeHtml(s.Nombre)}</td>
      <td>${escapeHtml(s.Correo)}</td>
      <td>
        <button class="edit" data-id="${s.id_estudiante}">Editar</button>
        <button class="delete" data-id="${s.id_estudiante}">Eliminar</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });

  pageInfo.textContent = `Página ${page} / ${pages} (${total} registros)`;
  // attach events
  document.querySelectorAll(".edit").forEach(b => b.onclick = e => openEdit(e.target.dataset.id));
  document.querySelectorAll(".delete").forEach(b => b.onclick = e => confirmDelete(e.target.dataset.id));
}

// ------ Util: escape HTML ------
function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

// ------ Pagination handlers ------
prevBtn.onclick = () => { if (page > 1) { page--; renderTable(); } };
nextBtn.onclick = () => { page++; renderTable(); };
pageSizeSelect.onchange = () => { page = 1; renderTable(); };
searchInput.oninput = () => { page = 1; renderTable(); };

// ------ Modal: abrir nuevo ------
btnAdd.onclick = () => {
  editingId = null;
  modalTitle.textContent = "Nuevo estudiante";
  inputName.value = "";
  inputEmail.value = "";
  inputPass.value = "";
  showModal(true);
};

// ------ Modal: abrir editar ------
function openEdit(id) {
  const st = students.find(x => String(x.id_estudiante) === String(id));
  if (!st) { alert("Estudiante no encontrado"); return; }
  editingId = id;
  modalTitle.textContent = "Editar estudiante";
  inputName.value = st.Nombre;
  inputEmail.value = st.Correo;
  inputPass.value = ""; // no se muestra la contraseña actual
  showModal(true);
}

// ------ Confirm delete ------
function confirmDelete(id) {
  if (!confirm("¿Eliminar este estudiante? Esta acción es irreversible.")) return;
  deleteStudent(id);
}

// ------ CRUD: crear/editar ------
btnSave.onclick = async () => {
  const Nombre = inputName.value.trim();
  const Correo = inputEmail.value.trim();
  const Contrasena = inputPass.value;

  if (!Nombre || !Correo) { alert("Nombre y correo son obligatorios"); return; }

  try {
    if (editingId) {
      // editar
      const res = await fetch(`${API_BASE}/estudiantes/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Nombre, Correo, Contrasena })
      });
      if (!res.ok) {
        const err = await res.json().catch(()=>({error:"error"}));
        throw new Error(err.error || err.message || "Error actualizando");
      }
      alert("Estudiante actualizado.");
    } else {
      // crear
      const res = await fetch(`${API_BASE}/estudiantes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Nombre, Correo, Contrasena })
      });
      if (!res.ok) {
        const err = await res.json().catch(()=>({error:"error"}));
        throw new Error(err.error || err.message || "Error creando");
      }
      alert("Estudiante creado.");
    }
    showModal(false);
    await loadStudents();
  } catch (err) {
    console.error(err);
    alert("Error: " + (err.message || "error"));
  }
};

// ------ DELETE ------
async function deleteStudent(id) {
  try {
    const res = await fetch(`${API_BASE}/estudiantes/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const err = await res.json().catch(()=>({error:"error"}));
      throw new Error(err.error || err.message || "Error eliminando");
    }
    alert("Estudiante eliminado.");
    await loadStudents();
  } catch (err) {
    console.error(err);
    alert("No se pudo eliminar el estudiante.");
  }
}

// ------ Modal helpers ------
function showModal(show) {
  modal.style.display = show ? "flex" : "none";
  modal.setAttribute("aria-hidden", show ? "false" : "true");
}
btnCancel.onclick = () => showModal(false);

// Cargar al inicio
loadStudents();
