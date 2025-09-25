// --- LOGIN ---
const loginBtn = document.getElementById("btn-login");
if (loginBtn) {
  loginBtn.onclick = () => {
    const email = document.getElementById("login-email").value;
    const pass = document.getElementById("login-pass").value;

    const db = loadData();
    const user = db.users.find(u => u.email === email && u.pass === pass);

    if (user) {
      alert("Bienvenido " + user.name);
      localStorage.setItem("currentUser", JSON.stringify(user));
      window.location.href = "app.html";
    } else {
      alert("Credenciales inválidas");
    }
  };
}
