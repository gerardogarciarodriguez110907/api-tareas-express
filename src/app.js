//importar todas las librerias para la cofiguracion de nuestro servidor
import express from "express";// el framework express nos permite crear un servidor de manera sencilla
import cors from "cors"; // 

//importar el router de tareas para poder usarlo en nuestro servidor
import TareasRouter from "./service/tareasService.js"; // importamos el router de tareas para poder usarlo en nuestro servidor

const app = express(); // creamos una instancia de express para poder usar sus metodos

app.use(cors()); // configurar los cors
app.use(express.json()); // configurar express para que pueda recibir datos en formato json

//servicio en la ruta raiz
// para comprobar que el servidor esta funcionando

app.get("/", (req, res) => { // configuramos la ruta principal de nuestro servidor
 res.send("Hola mundo desde mi proyecto de Node"); // enviamos un mensaje de respuesta al cliente
})

//
app.use("/tareas", TareasRouter);

//exportar para que se pueda usar en index
export default app; // exportamos la instancia de express para poder usarla en otros archivos
