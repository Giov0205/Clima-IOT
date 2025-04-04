
import { Request, Response } from "express";
import { Op } from "sequelize";
import axios from "axios";
import Parcela from "../models/Parcela";

export class ParcelaController {
  static getAll = async (_req: Request, res: Response): Promise<void> => {
    try {
      const parcelas = await Parcela.findAll({ where: { eliminada: false } });
      res.json(parcelas);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener parcelas" });
    }
  };

  static getEliminadas = async (_req: Request, res: Response): Promise<void> => {
    try {
      const parcelas = await Parcela.findAll({ where: { eliminada: true } });
      res.json(parcelas);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener parcelas eliminadas" });
    }
  };

  static updateParcela = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const parcela = await Parcela.findByPk(id);
      if (!parcela) {
        res.status(404).json({ error: "Parcela no encontrada" });
        return;
      }
      await parcela.update(req.body);
      res.json(parcela);
    } catch (error) {
      res.status(500).json({ error: "Error al actualizar parcela" });
    }
  };

  static marcarComoEliminada = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const parcela = await Parcela.findByPk(id);
      if (!parcela) {
        res.status(404).json({ error: "Parcela no encontrada" });
        return;
      }
      await parcela.update({ eliminada: true });
      res.json({ mensaje: "Parcela marcada como eliminada" });
    } catch (error) {
      res.status(500).json({ error: "Error al eliminar parcela" });
    }
  };

  static sincronizarDesdeApi = async (_req: Request, res: Response): Promise<void> => {
    try {
      const { data } = await axios.get("https://moriahmkt.com/iotapp/updated/ ");
      const parcelasApi = data.parcelas;

      const idsDesdeApi = parcelasApi.map((p: any) => p.id);

      for (const parcela of parcelasApi) {
        const [parcelaBD, creada] = await Parcela.findOrCreate({
          where: { id: parcela.id },
          defaults: {
            nombre: parcela.nombre,
            ubicacion: parcela.ubicacion,
            responsable: parcela.responsable,
            tipo_cultivo: parcela.tipo_cultivo,
            ultimo_riego: new Date(parcela.ultimo_riego),
            latitud: parcela.latitud,
            longitud: parcela.longitud,
            eliminada: false,
          },
        });

        if (!creada) {
          await parcelaBD.update({
            nombre: parcela.nombre,
            ubicacion: parcela.ubicacion,
            responsable: parcela.responsable,
            tipo_cultivo: parcela.tipo_cultivo,
            ultimo_riego: new Date(parcela.ultimo_riego),
            latitud: parcela.latitud,
            longitud: parcela.longitud,
            eliminada: false,
          });
        }
      }

      await Parcela.update(
        { eliminada: true },
        {
          where: {
            id: { [Op.notIn]: idsDesdeApi },
          },
          individualHooks: true, // Esto actualiza correctamente updatedAt
        }
      );

      res.json({ mensaje: "Parcelas sincronizadas correctamente." });
    } catch (error) {
      console.error("❌ Error al sincronizar parcelas:", error);
      res.status(500).json({ error: "Error al sincronizar parcelas" });
    }
  };
}
