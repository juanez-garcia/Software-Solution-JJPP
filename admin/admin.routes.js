import express from "express";

export default function adminRoutes(pool) {
  const router = express.Router();

  // GET estudiantes
  router.get("/estudiantes", async (req, res) => {
    try {
      const [rows] = await pool.query("SELECT * FROM Estudiantes");
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error obteniendo estudiantes" });
    }
  });

  // POST crear estudiante
  router.post("/estudiantes", async (req, res) => {
    const { Nombre, Correo, Contrasena } = req.body;
    try {
      await pool.query(
        "INSERT INTO Estudiantes (Nombre, Correo, Contrasena) VALUES (?, ?, ?)",
        [Nombre, Correo, Contrasena]
      );
      res.json({ message: "Estudiante creado" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error creando estudiante" });
    }
  });

  // PUT editar
  router.put("/estudiantes/:id", async (req, res) => {
    const { id } = req.params;
    const { Nombre, Correo, Contrasena } = req.body;
    try {
      await pool.query(
        "UPDATE Estudiantes SET Nombre=?, Correo=?, Contrasena=? WHERE id_estudiante = ?",
        [Nombre, Correo, Contrasena, id]
      );
      res.json({ message: "Estudiante actualizado" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error actualizando estudiante" });
    }
  });

  // DELETE
  router.delete("/estudiantes/:id", async (req, res) => {
    const { id } = req.params;
    try {
      await pool.query("DELETE FROM Estudiantes WHERE id_estudiante = ?", [id]);
      res.json({ message: "Estudiante eliminado" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error eliminando estudiante" });
    }
  });

  return router;
}
