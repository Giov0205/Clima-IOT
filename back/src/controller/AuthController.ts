import { Request, Response } from "express";
import Usuario from "../models/User";
import { cifrarContrasena, verificarContrasena } from "../utils/auth";
import { generarJWT } from "../utils/jwt";
import jwt from "jsonwebtoken";

export class AuthController {
    static createAccount = async (req: Request, res: Response) => {
        const { email, password, respuestaSeguridad } = req.body;

        const userExist = await Usuario.findOne({ where: { email } });
        if (userExist) {
            const error = new Error('El usuario ya existe');
            res.status(409).json({ error: error.message });
            return;
        }

        try {
            const user = new Usuario(req.body);
            user.password = await cifrarContrasena(password);
            user.respuestaSeguridad = respuestaSeguridad;
            await user.save();

            res.status(201).json('Cuenta Creada');
        } catch (error) {
            console.error("Error al crear cuenta:", error);
            res.status(500).json({ error: 'Hubo un error' });
        }
    };

    static login = async (req: Request, res: Response) => {
        const { email, password } = req.body;

        const usuario = await Usuario.findOne({ where: { email } });
        if (!usuario) {
            const error = new Error('Usuario no encontrado');
            res.status(404).json({ error: error.message });
            return;
        }

        const isPasswordCorrect = await verificarContrasena(password, usuario.password);
        if (!isPasswordCorrect) {
            const error = new Error('Contraseña incorrecta');
            res.status(401).json({ error: error.message });
            return;
        }

        const token = generarJWT(usuario.id, usuario.role);
        res.json({ token });
    };

    static user = async (req: Request, res: Response) => {
        try {
            const userId = req.usuario.id;
            const user = await Usuario.findByPk(userId, {
                attributes: ['nombre', 'email', 'password']
            });
            if (!user) {
                res.status(404).json({ message: 'Usuario no encontrado' });
                return;
            }
            res.json(user);
        } catch (error) {
            console.error("Error al obtener usuario:", error);
            res.status(500).json({ message: 'Error interno del servidor', error });
        }
    };

    static verificarRespuestaSeguridad = async (req: Request, res: Response) => {
        const { respuestaSeguridad } = req.body;

        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res.status(401).json({ error: "No estás autenticado" });
        }

        try {
            const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);
            console.log("Token decodificado:", decoded);

            const usuario = await Usuario.findByPk(decoded.id);
            console.log("Usuario encontrado:", usuario?.email);

            if (!usuario) {
                return res.status(404).json({ error: "Usuario no encontrado" });
            }

            if (usuario.respuestaSeguridad !== respuestaSeguridad) {
                return res.status(400).json({ error: "Respuesta incorrecta" });
            }

            return res.json({ success: true });
        } catch (error) {
            console.error("Error en verificarRespuestaSeguridad:", error);
            return res.status(500).json({ error: "Error al verificar respuesta de seguridad" });
        }
    };
}
