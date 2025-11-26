import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";
import adminRoutes from "./admin/admin.routes.js";
import adminTutorRoutes from "./admin/admin.tutors.routes.js";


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

app.use("/admin", adminRoutes(pool));
app.use("/admin/tutors", adminTutorRoutes(pool));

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
    // Estudiante
    const [student] = await pool.query(
      'SELECT * FROM Estudiantes WHERE Correo = ? AND Contrasena = ?',
      [email, password]
    );
    if (student.length > 0)
      return res.json({
        role: 'student',
        id_estudiante: student[0].id_estudiante,
        Nombre: student[0].Nombre,
        Correo: student[0].Correo
      });

    // Tutor estudiante
    const [tutorStudent] = await pool.query(
      'SELECT * FROM TutoresEstudiantes WHERE Correo = ? AND Contrasena = ?',
      [email, password]
    );
    if (tutorStudent.length > 0)
      return res.json({
        role: 'tutor_student',
        id_tutor: tutorStudent[0].id_tutor_estu,
        Nombre: tutorStudent[0].Nombre,
        Correo: tutorStudent[0].Correo
      });

    // Tutor docente
    const [tutorTeacher] = await pool.query(
      'SELECT * FROM TutoresDocentes WHERE Correo = ? AND Contrasena = ?',
      [email, password]
    );
    if (tutorTeacher.length > 0)
      return res.json({
        role: 'tutor_teacher',
        id_tutor: tutorTeacher[0].id_tutor_docente,
        Nombre: tutorTeacher[0].Nombre,
        Correo: tutorTeacher[0].Correo
      });

    // Admin
    const [admin] = await pool.query(
      'SELECT * FROM Administradores WHERE Correo = ? AND Contrasena = ?',
      [email, password]
    );
    if (admin.length > 0)
      return res.json({
        role: 'admin',
        id_admin: admin[0].id_admin,
        Nombre: admin[0].Nombre,
        Correo: admin[0].Correo
      });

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


app.get("/reservas/:estudianteNombre", async (req, res) => {
  const { estudianteNombre } = req.params;

  try {
    // Buscar ID del estudiante
    const [estRows] = await pool.query(
      "SELECT id_estudiante FROM Estudiantes WHERE Nombre = ?",
      [estudianteNombre]
    );

    if (estRows.length === 0) {
      return res.status(400).json({ message: "Estudiante no encontrado" });
    }

    const id_estudiante = estRows[0].id_estudiante;

    // Obtener reservas + tutor (puede ser docente o estudiante)
    const [reservas] = await pool.query(
      `
      SELECT 
        r.id,
        r.materia,
        r.fecha,
        r.hora,
        r.id_tutor,
        COALESCE(te.Nombre, td.Nombre) AS tutorNombre,
        COALESCE(te.Materia, td.Materia) AS tutorMateria
      FROM Reservas r
      LEFT JOIN TutoresEstudiantes te ON r.id_tutor = te.id_tutor_estu
      LEFT JOIN TutoresDocentes td ON r.id_tutor = td.id_tutor_docente
      WHERE r.id_estudiante = ?
      ORDER BY r.fecha ASC, r.hora ASC
      `,
      [id_estudiante]
    );

    res.json(reservas);

  } catch (error) {
    console.error("Error obteniendo reservas:", error);
    res.status(500).json({ message: "Error al obtener reservas" });
  }
});


// Obtener estadísticas generales para dashboard del admin
app.get("/admin/stats", async (req, res) => {
  try {
    const [[{ totalUsers }]] = await pool.query(`
      SELECT COUNT(*) AS totalUsers 
      FROM Estudiantes
    `);

    const [[{ totalTutors }]] = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM TutoresEstudiantes) +
        (SELECT COUNT(*) FROM TutoresDocentes)
        AS totalTutors
    `);

    const [[{ totalResMonth }]] = await pool.query(`
      SELECT COUNT(*) AS totalResMonth
      FROM Reservas
      WHERE MONTH(fecha) = MONTH(CURDATE())
    `);

    const [[{ topSubject }]] = await pool.query(`
      SELECT materia
      FROM Reservas
      GROUP BY materia
      ORDER BY COUNT(*) DESC
      LIMIT 1
    `);

    res.json({
      totalUsers,
      totalTutors,
      totalResMonth,
      topSubject: topSubject || "—"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error cargando estadísticas" });
  }
});


//endpoint calificaciones
app.post("/calificaciones", async (req, res) => {
  const { id_reserva, id_estudiante, id_tutor, comentario, calificacion } = req.body;

  if (!id_reserva || !id_estudiante || !id_tutor || !calificacion) {
    return res.status(400).json({ message: "Datos incompletos." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO Calificaciones (id_reserva, id_estudiante, id_tutor, comentario, calificacion)
       VALUES (?, ?, ?, ?, ?)`,
      [id_reserva, id_estudiante, id_tutor, comentario, calificacion]
    );

    res.json({ success: true, message: "Calificación registrada con éxito." });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error al guardar la calificación." });
  }
});

