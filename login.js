document.getElementById('btn-login').addEventListener('click', async () => {
  const data = {
    email: document.getElementById('login-email').value.trim(),
    password: document.getElementById('login-pass').value.trim()
  };

  if (!data.email || !data.password) {
    alert("Por favor, ingresa tu correo y contraseña.");
    return;
  }

  try {
    const res = await fetch('http://localhost:3000/login', { // mantuve /login (igual que tu versión)
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (res.ok) {
      const user = await res.json();

      // Normaliza campos por si el servidor responde con mayúsculas o minúsculas
      const correo = user.Correo || user.correo || user.email || data.email;
      const nombre = user.Nombre || user.nombre || user.name || 'Usuario';
      const role = user.role || user.rol || user.roleName || 'student';

      // 🟢 Detectar ID sin importar el nombre del campo
      const userId =
        user.id ||
        user.ID ||
        user.id_estudiante ||
        user.Id ||
        user.idUsuario ||
        user.id_user;

      // Guardar ID en localStorage
      if (userId) {
        localStorage.setItem('id_usuario', userId);
      } else {
        console.warn("⚠ El servidor no envió el ID del usuario.");
      }


      // Guardar en localStorage para que app.html lo use
      localStorage.setItem('userEmail', correo);
      localStorage.setItem('userName', nombre);
      localStorage.setItem('userRole', role);
      

      alert(`✅ Bienvenido, ${nombre}`);

      // Redirección según rol (puedes cambiar destinos si quieres páginas distintas)
      switch (role) {
        case 'student':
        case 'tutor_student':
        case 'tutor_teacher':
        case 'admin':
          // por ahora todos van a app.html; cambia si quieres dashboards distintos
          window.location.href = "app.html";
          break;
        default:
          window.location.href = "app.html";
          break;
      }
    } else {
      // intenta leer mensaje del servidor si lo envía
      let msg = '❌ Correo o contraseña incorrectos';
      try {
        const err = await res.json();
        if (err && (err.message || err.msg)) msg = err.message || err.msg;
      } catch (e) { /* no JSON */ }
      alert(msg);
    }
  } catch (error) {
    console.error('Error al intentar iniciar sesión:', error);
    alert('Error al intentar iniciar sesión. Revisa la consola del navegador.');
  }
});
