import { getUser } from "../utils/auth";


export default function Admin(){
    
    const user = getUser()

    return(

        <div className="p-10">

            <h1 className="text-2x1 font-bold">
                Painel Administrativo
            </h1>

            <p>Administrador: {user.nome}</p>
            
        </div>
    )
}