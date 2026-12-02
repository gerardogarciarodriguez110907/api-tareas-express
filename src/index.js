import app from "./app.js"; // importamos la instancia de express desde app.js
import "dotenv/config"; // importamos dotenv para poder usar variables de entorno

//extraer el valor de port del .env
const PORT = process.env.PORT

app.listen(PORT, () => { // configuramos el puerto en el que se ejecutara nuestro servidor
 console.log(`El servidor inicio en el puerto ${PORT}`); // mostramos un mensaje en consola para indicar que el servidor esta corriendo
})

// generar un proyecto con node
//npm init -y


//npm install express dotenv cors
