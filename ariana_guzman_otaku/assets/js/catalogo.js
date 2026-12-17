const categorias = document.querySelector("#categorias");
const subcategorias = document.querySelector("#subcategorias");
const listaEventos = document.querySelector(".lista_eventos");
const estado = document.querySelector("#estado");
const preventa = document.querySelector("#preventa");

let eventos = [];
let categoriaActual = "";
let subcategoriaActual = "";

function agregarBoton(contenedor, texto, activo, accion) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = texto;
    boton.className = activo ? "activo" : "secundario";
    boton.addEventListener("click", accion);
    contenedor.append(boton);
}


function mostrarFiltros() {
    categorias.textContent = "";
    subcategorias.textContent = "";

    const nombresCategorias = [""];
    for (const evento of eventos) {
        if (!nombresCategorias.includes(evento.categoria)) nombresCategorias.push(evento.categoria);
    }
    for (const nombre of nombresCategorias) {
        agregarBoton(categorias, nombre || "Todas", nombre === categoriaActual, () => {
            categoriaActual = nombre;
            subcategoriaActual = "";
            mostrarFiltros();
            mostrarEventos();
        });
    }


    if (categoriaActual === "") return;

    const nombresSubcategorias = [""];
    for (const evento of eventos) {
        if (evento.categoria === categoriaActual && !nombresSubcategorias.includes(evento.subcategoria)) {
            nombresSubcategorias.push(evento.subcategoria);
        }
    }
    for (const nombre of nombresSubcategorias) {
        agregarBoton(subcategorias, nombre || "Todas las subcategorías", nombre === subcategoriaActual, () => {
            subcategoriaActual = nombre;
            mostrarFiltros();
            mostrarEventos();
        });
    }
}

function mostrarEventos() {
    listaEventos.textContent = "";
    preventa.hidden = true;
    const hoy = fechaHoy();

    for (const evento of eventos) {
        if (categoriaActual !== "" && evento.categoria !== categoriaActual) continue;
        if (subcategoriaActual !== "" && evento.subcategoria !== subcategoriaActual) continue;

        const tarjeta = crearTarjeta(evento, "");


        if (evento.cupos !== undefined) {
            const cupos = document.createElement("p");
            cupos.textContent = `Cupos disponibles · ${evento.cupos}%`;
            const barra = document.createElement("progress");
            barra.max = 100;
            barra.value = evento.cupos;
            tarjeta.querySelector(".precio-evento").after(cupos, barra);
        }

 
        if (evento.entradas) {
            const comprar = document.createElement("a");
            comprar.className = "boton";
            comprar.href = evento.entradas;
            comprar.textContent = "Comprar";
            tarjeta.querySelector(".acciones").append(comprar);
        }

        listaEventos.append(tarjeta);

  
        if (preventa.hidden && evento.preventa && evento.preventa.cierre >= hoy) {
            preventa.querySelector("h2").textContent = `Preventa · ${evento.titulo}`;
            preventa.querySelector("p").textContent = `Hasta ${evento.preventa.cierre}. ${evento.preventa.texto}`;
            preventa.querySelector("a").href = `evento.html?id=${evento.id}`;
            preventa.hidden = false;
        }
    }

    const cantidad = listaEventos.children.length;
    estado.textContent = cantidad ? `${cantidad} eventos disponibles` : "No hay eventos en este grupo.";
}

async function iniciar() {
   
    const todos = await cargarEventos("../data/eventos.json");
    const hoy = fechaHoy();
    for (const evento of todos) {
        if (evento.fecha >= hoy) eventos.push(evento);
    }
    eventos.sort((a, b) => a.fecha.localeCompare(b.fecha));

   
    const categoria = new URLSearchParams(window.location.search).get("categoria");
    if (eventos.find(evento => evento.categoria === categoria)) categoriaActual = categoria;

    mostrarFiltros();
    mostrarEventos();
}

iniciar().catch(error => {
    estado.textContent = error.message;
});
