import bcrypt from "bcrypt"
import crypto from "crypto"
import { prismaClient } from "../../prisma/prisma.js";
import { signAccessToken, signRefreshToken } from "../utils/jwt.js"


export async function criarUsuario(req, res) {

  try {
    console.log("📥 Requisição recebida em /usuarios:", req.body);

    // Define a complexidade (salt rounds)
    const saltRounds = 10;
    const nome = req.body.nome;
    const email = req.body.email;
    const senha = req.body.senha
    const tipoUsuario = req.body.tipoUsuario

    // if(nome === "")
    //   return res.status(400).json({message: "Nome não deve estar vazio"})
    
    // if (senha.length >= 6 && senha.length <= 12 &&
    // /[A-Z]/.test(senha) &&
    // /\d/.test(senha) &&
    // /[@#$%&]/.test(senha)) {
    // console.log("Senha válida!");
    // } else {
    // console.log("Senha inválida!");
    // return res.status(400).json({message: "Senha precisa ter entre 6 a 12 caractéres"})
    // }
      
   
   
    // Gera o hash da senha
    const hashedPassword = await bcrypt.hash( senha, saltRounds);
    const usuario = await prismaClient.usuario.create({
      data: {
        nome: nome,
        email: email,
        senha: hashedPassword,
        tipoUsuario: tipoUsuario
      },
    });

    console.log("✅ Usuário criado:", usuario);
    return res.status(201).json(usuario);
  } catch (error) {
    console.error("❌ Erro ao criar usuário:", error);

    if (error.code === "P2002") {
      return res
        .status(400)
        .send("Falha ao cadastrar usuário: Email já cadastrado!");
    }

    return res.status(500).send("Erro inesperado no servidor");
  }
}

export async function loginUsuario(req,res){

  const { email, senha } = req.body

  const usuario = await prismaClient.usuario.findUnique({
    where:{ email }
  })

  if(!usuario){
    return res.status(401).json({message:"Email ou senha inválidos"})
  }

  const senhaValida = await bcrypt.compare(senha, usuario.senha)

  if(!senhaValida){
    return res.status(401).json({message:"Email ou senha inválidos"})
  }

  const payload = {
    id: usuario.id,
    tipoUsuario: usuario.tipoUsuario
  }

  const accessToken = signAccessToken(payload)
  const refreshToken = signRefreshToken(payload)

return res.json({
  accessToken,
  refreshToken,
  usuario: {
    id: usuario.id,
    nome: usuario.nome,
    tipoUsuario: usuario.tipoUsuario
  }
})
}

export async function esqueciSenha(req,res){
  const {email} = req.body

  const usuario = await prismaClient.usuario.findUnique({
    where:{email}
  })
  if(!usuario){
    return res.status(404).jsom({message:"Usuário não encontrado"})
  }

  const token = crypto.randomBytes(32).toString("hex")

  await prismaClient.usuario.update({
    where:{ id: usuario.id },
    data:{
      resetToken: token,
      resetTokenExpires: new Date(Date.now() + 3600000) // 1h
    }
  })

  console.log("Token de recuperação: ", token)

  return res.json({
    message:"Email de recuperação enviado"
  })
}

export async function resetarSenha(req,res){
  const {token,senha,confirmarSenha} = req.body
  if(senha !== confirmarSenha){
    return res.status(400).json({
      message:"Senhas não coincidem"
    })
  }

  const usuario = await prismaClient.usuario.findFirst({
    where:{
      resetToken: token,
      resetTokenExpires:{
        gt: new Date()
      }
    }
  })
  if(!usuario){
    return res.status(400).json({
      message:"Token inválido ou expirado"
    })
  }

  const hash = await bcrypt.hash(senha,10)

  await prismaClient.usuario.update({
    where:{ id: usuario.id },
    data:{
        senha: hash,
        resetToken: null,
        resetTokenExpires: null
    }
  })

  return res.json({
    message: "Senha atualizada com sucesso"
  })
}