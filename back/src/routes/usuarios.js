import { Router } from "express";
import { criarUsuario, 
         loginUsuario,
         esqueciSenha,
         resetarSenha
         } from "../controller/UsuariosController.js";

export const usuarioRouter = Router();

usuarioRouter.post("/register", criarUsuario)

usuarioRouter.post("/login", loginUsuario)

usuarioRouter.post("/esqueci-senha", esqueciSenha)

usuarioRouter.post("/resetar-senha", resetarSenha)