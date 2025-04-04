import { Router } from "express";
import { ParcelaController } from "../controller/ParcelaController";

const router = Router();


router.get("/", ParcelaController.getAll);
router.get("/eliminadas", ParcelaController.getEliminadas);
router.put("/:id", ParcelaController.updateParcela);
router.patch("/:id/eliminar", ParcelaController.marcarComoEliminada);
router.post("/sync", ParcelaController.sincronizarDesdeApi);


export default router;
