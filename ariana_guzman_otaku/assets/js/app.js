const listaEventos = document.querySelector(".lista_eventos");
const masBuscados = document.querySelector("#mas-buscados");
const estado = document.querySelector("#estado-inicio");
const botonAnterior = document.querySelector("#anterior");
const botonSiguiente = document.querySelector("#siguiente");

let eventos = [];
let posicion = 0;
const porPagina = 3;


function mostrarEventos() {
    listaEventos.textContent = "";
    let hasta = posicion + porPagina;
    if (hasta > eventos.length) hasta = eventos.length;

    for (let i = posicion; i < hasta; i++) {
        listaEventos.append(crearTarjeta(eventos[i], "pages/"));
    }

    botonAnterior.disabled = posicion === 0;
    botonSiguiente.disabled = hasta >= eventos.length;
    estado.textContent = eventos.length
        ? `${posicion + 1} - ${hasta} de ${eventos.length} eventos`
        : "Todavía no hay próximos eventos.";
}

botonAnterior.addEventListener("click", () => {
    posicion = posicion - porPagina;
    mostrarEventos();
});

botonSiguiente.addEventListener("click", () => {
    posicion = posicion + porPagina;
    mostrarEventos();
});

async function iniciar() {

    const todos = await cargarEventos("data/eventos.json");


    const hoy = fechaHoy();
    for (const evento of todos) {
        if (evento.fecha >= hoy && evento.ciudad === "La Paz") eventos.push(evento);
    }
    eventos.sort((a, b) => a.fecha.localeCompare(b.fecha));

  
    for (let i = 0; i < 4 && i < eventos.length; i++) {
        masBuscados.innerHTML += `
            <li>
                <a href="pages/evento.html?id=${eventos[i].id}">${eventos[i].titulo}</a>
                <small>${eventos[i].fecha} · ${eventos[i].ciudad}</small>
            </li>
        `;
    }

    mostrarEventos();
}

iniciar().catch(error => {
    estado.textContent = error.message;
});
