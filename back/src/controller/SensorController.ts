import type { Request, Response } from "express";
import axios from "axios";
import SensorGeneral from "../models/SensorGeneral";

export class SensorController {
  static crear = async (req: Request, res: Response): Promise<void> => {
    try {
      const sensor = await SensorGeneral.create({
        ...req.body,
        fecha: new Date(),
      });
      res.status(201).json(sensor);
    } catch (error) {
      res.status(500).json({ error: "Error al crear sensor general" });
    }
  };

  static todos = async (_req: Request, res: Response): Promise<void> => {
    try {
      const sensores = await SensorGeneral.findAll({
        order: [["createdAt", "DESC"]],
      });

      if (!sensores.length) {
        res.status(404).json({ error: "No hay mediciones generales registradas" });
        return;
      }

      res.json(sensores);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener sensores generales" });
    }
  };

  static ultimo = async (_req: Request, res: Response): Promise<void> => {
    try {
      const sensor = await SensorGeneral.findOne({
        order: [["createdAt", "DESC"]],
      });

      if (!sensor) {
        res.status(404).json({ error: "No hay datos del sensor general aún" });
        return;
      }

      res.json(sensor);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener último sensor general" });
    }
  };

  static syncDesdeApi = async (_req: Request, res: Response): Promise<void> => {
    try {
      const { data } = await axios.get("http://moriahmkt.com/iotapp/updated/");
      const sensores = data.sensores;

      const ultimo = await SensorGeneral.findOne({
        order: [["createdAt", "DESC"]],
      });

      const haCambiado =
        !ultimo ||
        ultimo.temperatura !== sensores.temperatura ||
        ultimo.humedad !== sensores.humedad ||
        ultimo.lluvia !== sensores.lluvia ||
        ultimo.sol !== sensores.sol;

      if (haCambiado) {
        const nuevo = await SensorGeneral.create({
          temperatura: sensores.temperatura,
          humedad: sensores.humedad,
          lluvia: sensores.lluvia,
          sol: sensores.sol,
          fecha: new Date(),
        });

        res.json({ mensaje: "Sensor general actualizado", nuevo });
      } else {
        res.json({ mensaje: "No hubo cambios en el sensor general" });
      }
    } catch (error) {
      console.error("❌ Error al sincronizar sensor general:", error);
      res.status(500).json({ error: "Error al sincronizar sensor general" });
    }
  };
}
