async function peticion() {

    const response = await fetch("http://localhost:3000/tareas/1", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            titulo: "Titulo",
            completada: true
        })

    })

    const data = await response.json();
    console.log(data);
}

peticion();