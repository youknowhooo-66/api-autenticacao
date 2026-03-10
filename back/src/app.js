import { usuarioRouter } from "./routes/usuarios.js";
import express from "express"
import cors from 'cors'

const app = express()

app.use(cors())
app.use(express.json())

app.get("/ping", (_,res) => {
    console.log("GET /ping chegou")
    res.send("pong")
});

app.use(usuarioRouter);
// app.post("/register", (req, res) => {
//   res.json({
//     message: "Usuário registrado"
//   })
// })
export default app;