// --- Mostrar / ocultar campos según el rol seleccionado ---
document.getElementById('reg-role').addEventListener('change', (e) => {
  const role = e.target.value;
  const gpaContainer = document.getElementById('gpa-container');
  const subjectContainer = document.getElementById('subject-container');
  const freeContainer = document.getElementById('free-container');

  // Ocultamos todo por defecto
  gpaContainer.style.display = 'none';
  subjectContainer.style.display = 'none';
  freeContainer.style.display = 'none';

  // Mostramos según el rol
  if (role === 'tutor_student') {
    gpaContainer.style.display = 'block';
    subjectContainer.style.display = 'block';
    freeContainer.style.display = 'block';
  } else if (role === 'tutor_teacher') {
    subjectContainer.style.display = 'block';
    freeContainer.style.display = 'block';
  } 
  // Estudiante y Administrador solo tienen nombre, correo y contraseña
});

// --- Enviar datos al backend ---
document.getElementById('btn-register').addEventListener('click', async () => {
  const role = document.getElementById('reg-role').value;
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-pass').value.trim();
  const gpa = document.getElementById('reg-gpa').value.trim();
  const subject = document.getElementById('reg-subject').value.trim();
  const free = document.getElementById('reg-free').checked;

  if (!name || !email || !password) {
    alert('Por favor, completa los campos obligatorios.');
    return;
  }

  // Construimos el objeto según el rol
  let data = { role, name, email, password };

  if (role === 'tutor_student') {
    data.gpa = gpa;
    data.subject = subject;
    data.free = free;
  } else if (role === 'tutor_teacher') {
    data.subject = subject;
    data.free = free;
  }

  try {
    const res = await fetch('http://127.0.0.1:3000/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const msg = await res.text();
    alert(msg);
  } catch (error) {
    console.error('❌ Error al registrar:', error);
    alert('Error al conectar con el servidor.');
  }
});
