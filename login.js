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
    const res = await fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (res.ok) {
      const user = await res.json();
      console.log("Respuesta login:", user);


      // Normaliza campos
      const correo = user.Correo || user.correo || user.email || data.email;
      const nombre = user.Nombre || user.nombre || user.name || 'Usuario';
      const role = (user.role || user.rol || user.roleName || 'student').toLowerCase();

      // Detectar ID
      const userId = user.id_estudiante;

      if (userId) {
        localStorage.setItem('id_usuario', userId);
      }

      // Guardar info del usuario
      localStorage.setItem('userEmail', correo);
      localStorage.setItem('userName', nombre);
      localStorage.setItem('userRole', role);

      alert(`✅ Bienvenido, ${nombre}`);

      // 🔥 REDIRECCIÓN SEGÚN ROL
      if (role === 'admin') {
        window.location.href = "./admindashboard.html";   // ⬅ AQUI VA EL DASHBOARD DEL ADMIN
      } else {
        window.location.href = "app.html";         // ⬅ Estudiantes y tutores
      }

    } else {
      let msg = '❌ Correo o contraseña incorrectos';
      try {
        const err = await res.json();
        if (err && (err.message || err.msg)) msg = err.message || err.msg;
      } catch (e) {}
      alert(msg);
    }
  } catch (error) {
    console.error('Error al intentar iniciar sesión:', error);
    alert('Error al intentar iniciar sesión. Revisa la consola del navegador.');
  }
});
