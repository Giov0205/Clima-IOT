import { Router } from "express";
import { SensorController } from "../controller/SensorController";
import { authenticate } from "../middleware/auth";
import { body } from "express-validator";
import { handleInputErrors } from "../middleware/validation";

const router = Router();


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


router.get("/", SensorController.todos);

router.get("/ultimo", SensorController.ultimo);


router.post("/sync", SensorController.syncDesdeApi);

export default router;
