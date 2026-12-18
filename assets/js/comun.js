async function cargarEventos(ruta) {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) {
        throw new Error(`No se pudo cargar el catálogo. Código ${respuesta.status}`);
    }
    const agenda = await respuesta.json();

    const eventos = [];
    for (const categoria of agenda.categorias) {
        for (const subcategoria of categoria.subcategorias) {
            for (const evento of subcategoria.eventos) {
                evento.categoria = categoria.nombre;
                evento.subcategoria = subcategoria.nombre;
                eventos.push(evento);
            }
        }
    }
    return eventos;
}


function fechaHoy() {
    return new Date().toLocaleDateString("en-CA");
}

function textoPrecio(evento) {
    return evento.precioBs === 0 ? "Entrada libre" : `Bs ${evento.precioBs}`;
}


function leerLista(clave) {
    return JSON.parse(localStorage.getItem(clave)) || [];
}

function estaEnLista(clave, id) {
    return leerLista(clave).includes(id);
}

function agregarALista(clave, id) {
    const lista = leerLista(clave);
    lista.push(id);
    localStorage.setItem(clave, JSON.stringify(lista));
}

function quitarDeLista(clave, id) {
    const lista = leerLista(clave);
    const nueva = [];
    for (const guardado of lista) {
        if (guardado !== id) nueva.push(guardado);
    }
    localStorage.setItem(clave, JSON.stringify(nueva));
}

function crearTarjeta(evento, carpeta) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "card-evento";
    tarjeta.innerHTML = `
        <div class="espacio-imagen"></div>
        <div class="card-cuerpo">
            <p class="etiqueta">${evento.categoria}</p>
            <h3>${evento.titulo}</h3>
            <p>${evento.fecha} · ${evento.hora}</p>
            <p>${evento.lugar} · ${evento.ciudad}</p>
            <p class="precio-evento">${textoPrecio(evento)}</p>
            <div class="acciones">
                <a class="boton" href="${carpeta}evento.html?id=${evento.id}">Ver detalles</a>
            </div>
        </div>
    `;
    if (evento.imagen) {
        const ruta = carpeta === "pages/" ? "assets/img/" : "../assets/img/";
        tarjeta.querySelector(".espacio-imagen").innerHTML = `<img src="${ruta}${evento.imagen}" alt="">`;
    }
    return tarjeta;
}
