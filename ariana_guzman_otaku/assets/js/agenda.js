const estado = document.querySelector("#estado");
const listaEventos = document.querySelector(".lista_eventos");
const calendario = document.querySelector("#calendario");
const dias = document.querySelector("#dias");
const tituloMes = document.querySelector("#mes-agenda");
const botonMesAnterior = document.querySelector("#mes-anterior");
const botonMesSiguiente = document.querySelector("#mes-siguiente");
const botonesFiltro = document.querySelectorAll(".filtro-agenda");
const botonesVista = document.querySelectorAll(".vista-agenda");

const nombresFiltros = { proximos: "Próximos", inscritos: "Inscritos", historial: "Historial" };
const nombresMeses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

let eventos = [];
let filtro = "proximos";
let vista = "lista";


const hoy = fechaHoy();
let anio = Number(hoy.slice(0, 4));
let mes = Number(hoy.slice(5, 7));


function separarEventos() {
    const guardados = leerLista("otakumedia.agenda");
    const inscritos = leerLista("otakumedia.inscritos");
    const grupos = { proximos: [], inscritos: [], historial: [] };

    for (const evento of eventos) {
        const guardado = guardados.includes(evento.id);
        const inscrito = inscritos.includes(evento.id);
        if (evento.fecha < hoy) {
            if (guardado || inscrito) grupos.historial.push(evento);
        } else {
            if (guardado) grupos.proximos.push(evento);
            if (inscrito) grupos.inscritos.push(evento);
        }
    }
    return grupos;
}

function mostrarCalendario(resultados) {
    tituloMes.textContent = `${nombresMeses[mes - 1]} ${anio}`;
    const prefijo = `${anio}-${mes < 10 ? "0" + mes : mes}`;


    const primerDia = new Date(anio, mes - 1, 1).getDay();
    const espacios = (primerDia + 6) % 7;
    const totalDias = new Date(anio, mes, 0).getDate();

    let html = "";
    for (let i = 0; i < espacios; i++) {
        html += "<span></span>";
    }

    let hayEventos = false;
    for (let numero = 1; numero <= totalDias; numero++) {
        const fecha = `${prefijo}-${numero < 10 ? "0" + numero : numero}`;
        html += `<div class="dia"><strong>${numero}</strong>`;
        for (const evento of resultados) {
            if (evento.fecha === fecha) {
                html += `<a href="evento.html?id=${evento.id}">${evento.titulo}</a>`;
                hayEventos = true;
            }
        }
        html += "</div>";
    }

    dias.innerHTML = html;
    estado.textContent = hayEventos ? "" : "No hay eventos de este filtro en el mes visible.";
}

function mostrarAgenda() {
    const grupos = separarEventos();
    const resultados = grupos[filtro];


    for (const boton of botonesFiltro) {
        boton.textContent = `${nombresFiltros[boton.value]} (${grupos[boton.value].length})`;
        boton.className = boton.value === filtro ? "filtro-agenda activo" : "filtro-agenda secundario";
    }
    for (const boton of botonesVista) {
        boton.className = boton.value === vista ? "vista-agenda activo" : "vista-agenda secundario";
    }

    listaEventos.hidden = vista !== "lista";
    calendario.hidden = vista !== "calendario";

    if (vista === "calendario") {
        mostrarCalendario(resultados);
        return;
    }

    listaEventos.textContent = "";
    for (const evento of resultados) {
        const tarjeta = crearTarjeta(evento, "");

        const botonQuitar = document.createElement("button");
        botonQuitar.type = "button";
        botonQuitar.className = "secundario";
        botonQuitar.textContent = filtro === "inscritos" ? "Cancelar asistencia" : "Quitar";
        botonQuitar.addEventListener("click", () => {
            if (filtro === "proximos") {
                quitarDeLista("otakumedia.agenda", evento.id);
            } else if (filtro === "inscritos") {
                quitarDeLista("otakumedia.inscritos", evento.id);
            } else {
                quitarDeLista("otakumedia.agenda", evento.id);
                quitarDeLista("otakumedia.inscritos", evento.id);
            }
            mostrarAgenda();
        });
        tarjeta.querySelector(".acciones").append(botonQuitar);

        listaEventos.append(tarjeta);
    }

    estado.textContent = resultados.length ? "" : "Todavía no hay eventos en esta sección.";
}

async function iniciar() {
    eventos = await cargarEventos("../data/eventos.json");
    eventos.sort((a, b) => a.fecha.localeCompare(b.fecha));

    for (const boton of botonesFiltro) {
        boton.addEventListener("click", () => {
            filtro = boton.value;
            mostrarAgenda();
        });
    }

    for (const boton of botonesVista) {
        boton.addEventListener("click", () => {
            vista = boton.value;

            if (vista === "calendario") {
                const primero = separarEventos()[filtro][0];
                if (primero) {
                    anio = Number(primero.fecha.slice(0, 4));
                    mes = Number(primero.fecha.slice(5, 7));
                }
            }
            mostrarAgenda();
        });
    }

    botonMesAnterior.addEventListener("click", () => {
        mes = mes - 1;
        if (mes === 0) {
            mes = 12;
            anio = anio - 1;
        }
        mostrarAgenda();
    });

    botonMesSiguiente.addEventListener("click", () => {
        mes = mes + 1;
        if (mes === 13) {
            mes = 1;
            anio = anio + 1;
        }
        mostrarAgenda();
    });

    mostrarAgenda();
}

iniciar().catch(error => {
    estado.textContent = error.message;
});
