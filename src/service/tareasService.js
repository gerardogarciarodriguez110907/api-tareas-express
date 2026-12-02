import { Router } from "express"; // para crear un conjunto de servicios

//crear el router de tareas: agrupa todos los servicios que empiezan con /tareas
//(el prefijo /tareas se configura en app.js con app.use("/tareas", TareasRouter))
const TareasRouter = Router();

//arreglo que funciona como nuestra "base de datos" en memoria
//OJO: si el servidor se reinicia, los datos vuelven a este estado inicial
const tareas = [{
    id: 1,
    titulo: "Tarea 1",
    completada: false
}]

//contador para generar ids unicos
//- es "let" porque su valor cambia (2, 3, 4...)
//- esta fuera de los servicios para que conserve su valor entre peticiones
//- solo aumenta, nunca retrocede: aunque se borre una tarea, su id no se reutiliza
//- tareas.length + 1 se calcula una sola vez, al iniciar el servidor
let siguienteId = tareas.length + 1

//validar que el id sea un numero entero positivo
//el id de la ruta siempre llega como texto, por ejemplo "5"
function validarId(id) {
    //Number convierte el texto COMPLETO: "1abc" -> NaN (parseInt daria 1)
    const numero = Number(id)
        //isInteger descarta NaN y decimales (2.5); > 0 descarta el 0 y los negativos
    return Number.isInteger(numero) && numero > 0
}

//GET /tareas -> consultar todas las tareas

TareasRouter.get("/", (req, res) => {
    //configurar las respuestas que regresa nuestro servicio
    //200 OK: regresamos el arreglo completo [ ... ]
    res.status(200).json(tareas);
});


//GET /tareas/:id -> consultar una tarea por id

TareasRouter.get("/:id", (req, res) => {

    // informacion que viene en la ruta
    const id = req.params.id //extraer el id que viene en la ruta

    //validar que el id tenga un formato correcto
    //400 Bad Request: el cliente mando un dato mal escrito
    //el return corta la funcion para que no se envie otra respuesta
    if (!validarId(id)) {
        return res.status(400).json({ message: "El id tiene que ser un numero entero positivo" })
    }

    //buscar la tarea y validar su existencia
    //find regresa el OBJETO si lo encuentra, o undefined si no existe
    const tarea = tareas.find(tarea => tarea.id === Number(id))

    //404 Not Found: el id esta bien escrito pero la tarea no existe
    if (!tarea) {
        return res.status(404).json({ message: "Tarea no encontrada" })
    }

    //200 OK: regresamos la tarea encontrada (un objeto { ... }, no un arreglo)
    res.status(200).json(tarea)
})

//POST /tareas -> registrar una nueva tarea (solo se recibe el titulo)

TareasRouter.post("/", (req, res) => {

    // informacion que viene en el body
    //solo extraemos el titulo; si mandan "completada" se ignora
    //si no viene body, usamos un objeto vacio para que no truene el servidor
    const { titulo } = req.body || {}

    //el titulo debe ser texto y no puede estar vacio
    //si no es texto, la primera parte ya es true y .trim() nunca se ejecuta
    if (typeof titulo !== "string" || titulo.trim() === "") {
        return res.status(400).json({ message: "El titulo es obligatorio y debe ser texto" })
    }

    //crear el objeto de la nueva tarea: los datos los decide el servidor
    const nuevaTarea = {
        id: siguienteId, //usamos el contador para asignar un id unico
        titulo: titulo.trim(), //guardamos el titulo sin espacios al inicio ni al final
        completada: false //toda tarea nueva inicia sin completar
    }

    //aumentamos el contador DESPUES de usarlo, para que la siguiente tarea tenga otro id
    siguienteId++

    //agregamos la tarea al final del arreglo
    //(funciona aunque tareas sea const: no reasignamos la variable, solo cambiamos su contenido)
    tareas.push(nuevaTarea)

    //201 Created: se creo un nuevo recurso; regresamos la tarea para que el cliente vea su id
    res.status(201).json(nuevaTarea)
})


//DELETE /tareas/:id -> eliminar una tarea por id

TareasRouter.delete("/:id", (req, res) => {

    // informacion que viene en la ruta
    const id = req.params.id //extraer el id que viene en la ruta

    //validar que el id tenga un formato correcto
    if (!validarId(id)) {
        return res.status(400).json({ message: "El id tiene que ser un numero entero positivo" })
    }

    //buscar la POSICION de la tarea en el arreglo
    //findIndex regresa la posicion (0, 1, 2...) o -1 si no la encuentra
    const indice = tareas.findIndex(tarea => tarea.id === Number(id))

    //comparamos con -1 y NO usamos !indice, porque la posicion 0 es valida y !0 es true
    if (indice === -1) {
        return res.status(404).json({ message: "Tarea no encontrada" })
    }

    //guardamos la tarea ANTES de borrarla para poder regresarla en la respuesta
    const tareaEliminado = tareas[indice]

    //splice(posicion, cantidad): eliminamos 1 elemento a partir de esa posicion
    tareas.splice(indice, 1)

    //200 OK con un mensaje y la tarea eliminada
    res.status(200).json({ message: "Tarea eliminada", tarea: tareaEliminado })
})


//PUT /tareas/:id -> actualizar una tarea (PUT reemplaza los datos de la tarea)

TareasRouter.put("/:id", (req, res) => {

    // informacion que viene en la ruta
    const id = req.params.id //extraer el id que viene en la ruta

    // informacion que viene en el body
    //extraer las propiedades de titulo y completada de cuerpo de la peticion
    // si no viene body, usamos un objeto vacio para que no truene el servidor
    const { titulo, completada } = req.body || {}

    //validar los datos de entrada (primero el id: si esta mal, no tiene caso revisar lo demas)
    if (!validarId(id)) {
        return res.status(400).json({ message: "El id tiene que ser un numero entero positivo" })
    }

    //el titulo debe ser texto y no puede estar vacio
    if (typeof titulo !== "string" || titulo.trim() === "") {
        return res.status(400).json({ message: "El titulo es obligatorio y debe ser texto" })
    }

    //completada solo puede ser true o false (rechaza "true" como texto, 1, undefined...)
    if (typeof completada !== "boolean") {
        return res.status(400).json({ message: "El estado de completada es obligatorio y debe ser true o false" })
    }

    //buscar la tarea y validar su existencia con find
    const tarea = tareas.find(tarea => tarea.id === Number(id))

    if (!tarea) {
        return res.status(404).json({ message: "Tarea no encontrada" })
    }

    //actualizar el objeto de tarea con los nuevos datos
    //tarea es el MISMO objeto que esta dentro del arreglo, asi que el arreglo queda actualizado
    tarea.titulo = titulo.trim() //guardamos el titulo sin espacios al inicio ni al final
    tarea.completada = completada

    //una sola respuesta: regresamos la tarea actualizada
    res.status(200).json(tarea)
})

// exportamos el router para poder usarlo en otros archivos
//(siempre debe ser la ultima parte del archivo)
export default TareasRouter;