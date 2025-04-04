import { Router } from "express";
import { SensorController } from "../controller/SensorController";
import { authenticate } from "../middleware/auth";
import { body } from "express-validator";
import { handleInputErrors } from "../middleware/validation";

const router = Router();

// ✅ Crear manualmente una medición general
router.post(
  "/",
  authenticate,
  body("temperatura").isFloat().withMessage("Temperatura inválida"),
  body("humedad").isFloat().withMessage("Humedad inválida"),
  body("lluvia").isFloat().withMessage("Lluvia inválida"),
  body("sol").isFloat().withMessage("Radiación solar inválida"),
  handleInputErrors,
  SensorController.crear
);

// ✅ Obtener todas las mediciones generales
router.get("/", SensorController.todos);

// ✅ Obtener la última medición general
router.get("/ultimo", SensorController.ultimo);

// ✅ Sincronizar datos desde la API externa
router.post("/sync", SensorController.syncDesdeApi);

export default router;
