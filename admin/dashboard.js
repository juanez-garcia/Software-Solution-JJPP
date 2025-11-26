async function cargarDashboard() {
  try {
    const res = await fetch("http://localhost:3000/admin/stats");
    const data = await res.json();

    document.getElementById("totalUsers").textContent = data.totalUsers;
    document.getElementById("totalTutors").textContent = data.totalTutors;
    document.getElementById("totalResMonth").textContent = data.totalResMonth;
    document.getElementById("topSubject").textContent = data.topSubject;

  } catch (e) {
    console.error("Error cargando dashboard:", e);
  }
}

window.onload = cargarDashboard;
