import { Router } from "express";
import { MedicionController } from "../controller/MedicionController";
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
  body("parcelaId").isInt().withMessage("ID de parcela inválido"),
  handleInputErrors,
  MedicionController.crear
);

router.get("/:parcelaId", MedicionController.porParcela);


router.post("/sync", MedicionController.syncDesdeApi);

router.get("/", MedicionController.todas);






export default router;
