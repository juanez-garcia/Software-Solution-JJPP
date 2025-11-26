import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a MySQL
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "SistemaTutorias",
});

// =========================
// REGISTRO
// =========================
app.post("/register", async (req, res) => {
  const { role, name, email, password, gpa, subject, free } = req.body;

  try {
    let query = "";
    let values = [];

    switch (role) {
      case "student":
        query = "INSERT INTO Estudiantes (Nombre, Correo, Contrasena) VALUES (?, ?, ?)";
        values = [name, email, password];
        break;

      case "tutor_student":
        query = "INSERT INTO TutoresEstudiantes (Nombre, Correo, Contrasena, Promedio, Materia, Gratuito) VALUES (?, ?, ?, ?, ?, ?)";
        values = [name, email, password, gpa || 0, subject || null, free ? 1 : 0];
        break;

      case "tutor_teacher":
        query = "INSERT INTO TutoresDocentes (Nombre, Correo, Contrasena, Materia, Gratuito) VALUES (?, ?, ?, ?, ?)";
        values = [name, email, password, subject || null, free ? 1 : 0];
        break;

      case "admin":
        query = "INSERT INTO Administradores (Nombre, Correo, Contrasena) VALUES (?, ?, ?)";
        values = [name, email, password];
        break;

      default:
        return res.status(400).send("❌ Rol no válido.");
    }

    await pool.query(query, values);
    res.status(200).send("✅ Usuario registrado correctamente.");
  } catch (err) {
    console.error("❌ Error al registrar usuario:", err);
    if (err.code === "ER_DUP_ENTRY") {
      res.status(400).send("⚠️ Este correo ya está registrado.");
    } else {
      res.status(500).send("❌ Error interno del servidor.");
    }
  }
});

// =========================
// LOGIN (ÚNICO ENDPOINT VÁLIDO)
// =========================
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const [student] = await pool.query(
      'SELECT * FROM Estudiantes WHERE Correo = ? AND Contrasena = ?',
      [email, password]
    );
    if (student.length > 0)
      return res.json({ role: 'student', Nombre: student[0].Nombre, Correo: student[0].Correo });

    const [tutorStudent] = await pool.query(
      'SELECT * FROM TutoresEstudiantes WHERE Correo = ? AND Contrasena = ?',
      [email, password]
    );
    if (tutorStudent.length > 0)
      return res.json({ role: 'tutor_student', Nombre: tutorStudent[0].Nombre, Correo: tutorStudent[0].Correo });

    const [tutorTeacher] = await pool.query(
      'SELECT * FROM TutoresDocentes WHERE Correo = ? AND Contrasena = ?',
      [email, password]
    );
    if (tutorTeacher.length > 0)
      return res.json({ role: 'tutor_teacher', Nombre: tutorTeacher[0].Nombre, Correo: tutorTeacher[0].Correo });

    const [admin] = await pool.query(
      'SELECT * FROM Administradores WHERE Correo = ? AND Contrasena = ?',
      [email, password]
    );
    if (admin.length > 0)
      return res.json({ role: 'admin', Nombre: admin[0].Nombre, Correo: admin[0].Correo });

    res.status(401).send('Correo o contraseña incorrectos');
  } catch (err) {
    console.error('❌ Error en login:', err);
    res.status(500).send('Error en el servidor');
  }
});

// =========================
// ENDPOINT DE TUTORES (FUNCIONAL)
// =========================
app.get('/tutores', async (req, res) => {
  try {
    const query = `
      SELECT 
        id_tutor_estu AS id,
        Nombre,
        Materia,
        Promedio,
        'student_tutor' AS tipo
      FROM TutoresEstudiantes
      UNION
      SELECT
        id_tutor_docente AS id,
        Nombre,
        Materia,
        NULL AS Promedio,
        'teacher_tutor' AS tipo
      FROM TutoresDocentes
    `;

    const [rows] = await pool.query(query);
    res.json(rows);

  } catch (err) {
    console.error("❌ Error al obtener tutores:", err);
    res.status(500).json({ msg: "Error al obtener tutores" });
  }
});

// =========================
// Servidor
// =========================
app.listen(3000, () => {
  console.log("Servidor activo en http://localhost:3000");
});


// =========================
// CREAR UNA RESERVA
// =========================
app.post("/reservas", async (req, res) => {
  const { estudianteNombre, tutorNombre, materia, fecha, hora } = req.body;

  try {
    // Buscar estudiante
    const [estRows] = await pool.query(
      "SELECT id_estudiante FROM Estudiantes WHERE Nombre = ?",
      [estudianteNombre]
    );

    if (estRows.length === 0) {
      return res.status(400).json({ message: "Estudiante no encontrado" });
    }

    const id_estudiante = estRows[0].id_estudiante;

    // Buscar tutor en TutoresEstudiantes
    const [tutorEstuRows] = await pool.query(
      "SELECT id_tutor_estu AS id FROM TutoresEstudiantes WHERE Nombre = ?",
      [tutorNombre]
    );

    // Buscar tutor en TutoresDocentes solo si no se encontró arriba
    let id_tutor = null;

    if (tutorEstuRows.length > 0) {
      id_tutor = tutorEstuRows[0].id;
    } else {
      const [tutorDocRows] = await pool.query(
        "SELECT id_tutor_docente AS id FROM TutoresDocentes WHERE Nombre = ?",
        [tutorNombre]
      );

      if (tutorDocRows.length > 0) {
        id_tutor = tutorDocRows[0].id;
      }
    }

    if (!id_tutor) {
      return res.status(400).json({ message: "Tutor no encontrado" });
    }

    // Insertar reserva
    await pool.query(
      "INSERT INTO Reservas (id_estudiante, id_tutor, materia, fecha, hora) VALUES (?, ?, ?, ?, ?)",
      [id_estudiante, id_tutor, materia, fecha, hora]
    );

    res.json({ message: "Reserva creada correctamente" });

  } catch (error) {
    console.error("Error creando reserva:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});



