import express from "express";

export default function adminTutorRoutes(pool) {
  const router = express.Router();

  // ============================================================
  //  GET LISTA DE TUTORES (Estudiantes + Docentes)
  // ============================================================
  router.get("/", async (req, res) => {
    try {
      const pagina = parseInt(req.query.pagina) || 1;
      const limite = parseInt(req.query.limite) || 10;
      const search = req.query.search || "";

      const offset = (pagina - 1) * limite;

      // Buscar tutores estudiantes
      const [estudiantes] = await pool.query(`
        SELECT *
        FROM TutoresEstudiantes
        WHERE Nombre LIKE ? OR Correo LIKE ? OR Materia LIKE ?
        LIMIT ? OFFSET ?
      `, [`%${search}%`, `%${search}%`, `%${search}%`, limite, offset]);

      // Buscar tutores docentes
      const [docentes] = await pool.query(`
        SELECT *
        FROM TutoresDocentes
        WHERE Nombre LIKE ? OR Correo LIKE ? OR Materia LIKE ?
        LIMIT ? OFFSET ?
      `, [`%${search}%`, `%${search}%`, `%${search}%`, limite, offset]);

      res.json({
        tutoresEstudiantes: estudiantes,
        tutoresDocentes: docentes
      });
    } catch (err) {
      console.error("❌ Error cargando tutores:", err);
      res.status(500).json({ error: "Error cargando tutores" });
    }
  });

  // ============================================================
  //  GET - OBTENER UN TUTOR POR ID Y TIPO
  // ============================================================
  router.get("/:tipo/:id", async (req, res) => {
    try {
      const { tipo, id } = req.params;

      let tabla = tipo === "estudiante" ? "TutoresEstudiantes" : "TutoresDocentes";
      let columna = tipo === "estudiante" ? "id_tutor_estu" : "id_tutor_docente";

      const [rows] = await pool.query(
        `SELECT * FROM ${tabla} WHERE ${columna} = ?`, [id]
      );

      if (rows.length === 0) return res.status(404).json({ error: "Tutor no encontrado" });

      res.json(rows[0]);

    } catch (err) {
      console.error("❌ Error obteniendo tutor:", err);
      res.status(500).json({ error: "Error obteniendo tutor" });
    }
  });

  // ============================================================
  //  POST - CREAR TUTOR
  // ============================================================
  router.post("/:tipo", async (req, res) => {
    try {
      const { tipo } = req.params;
      const { Nombre, Correo, Contrasena = "1234", Materia, Promedio, Gratuito } = req.body;

      let tabla = tipo === "estudiante" ? "TutoresEstudiantes"
                                        : "TutoresDocentes";

      let campos = ["Nombre", "Correo", "Contrasena", "Materia", "Gratuito"];
      let valores = [Nombre, Correo, Contrasena, Materia, Gratuito];

      if (tipo === "estudiante") {
        campos.push("Promedio");
        valores.push(Promedio);
      }

      const sql = `
        INSERT INTO ${tabla} (${campos.join(", ")})
        VALUES (${campos.map(() => "?").join(", ")})
      `;

      await pool.query(sql, valores);

      res.json({ message: "Tutor creado exitosamente" });

    } catch (err) {
      console.error("❌ Error creando tutor:", err);
      res.status(500).json({ error: "Error creando tutor" });
    }
  });

  // ============================================================
  //  PUT - EDITAR TUTOR
  // ============================================================
  router.put("/:tipo/:id", async (req, res) => {
    try {
      const { tipo, id } = req.params;
      const { Nombre, Correo, Materia, Promedio, Gratuito } = req.body;

      let tabla = tipo === "estudiante" ? "TutoresEstudiantes"
                                        : "TutoresDocentes";

      let columna = tipo === "estudiante" ? "id_tutor_estu"
                                          : "id_tutor_docente";

      let campos = ["Nombre = ?", "Correo = ?", "Materia = ?", "Gratuito = ?"];
      let valores = [Nombre, Correo, Materia, Gratuito];

      if (tipo === "estudiante") {
        campos.push("Promedio = ?");
        valores.push(Promedio);
      }

      valores.push(id);

      const sql = `
        UPDATE ${tabla}
        SET ${campos.join(", ")}
        WHERE ${columna} = ?
      `;

      await pool.query(sql, valores);

      res.json({ message: "Tutor actualizado" });

    } catch (err) {
      console.error("❌ Error actualizando tutor:", err);
      res.status(500).json({ error: "Error actualizando tutor" });
    }
  });

  // ============================================================
  //  DELETE - ELIMINAR TUTOR
  // ============================================================
  router.delete("/:tipo/:id", async (req, res) => {
    try {
      const { tipo, id } = req.params;

      let tabla = tipo === "estudiante" ? "TutoresEstudiantes"
                                        : "TutoresDocentes";

      let columna = tipo === "estudiante" ? "id_tutor_estu"
                                          : "id_tutor_docente";

      await pool.query(`DELETE FROM ${tabla} WHERE ${columna} = ?`, [id]);

      res.json({ message: "Tutor eliminado" });

    } catch (err) {
      console.error("❌ Error eliminando tutor:", err);
      res.status(500).json({ error: "Error eliminando tutor" });
    }
  });

  return router;
}
