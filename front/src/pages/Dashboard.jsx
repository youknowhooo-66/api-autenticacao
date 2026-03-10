import { getUser } from "../utils/auth";


export default function Dashboard(){
    const user = getUser()

    return(
        <div className="p-10">

            <h1 className="text-2x1 font-bold">
                Bem vindo {user.nome}
            </h1>

            <p>Área do usuário</p>
            
        </div>
    )
}