const formulario = document.querySelector("#filtros");
const buscar = document.querySelector("#buscar");
const actividad = document.querySelector("#actividad");
const ciudad = document.querySelector("#ciudad-filtro");
const zona = document.querySelector("#zona-filtro");
const periodo = document.querySelector("#periodo");
const rangoFechas = document.querySelector("#rango-fechas");
const desde = document.querySelector("#desde");
const hasta = document.querySelector("#hasta");
const precio = document.querySelector("#precio");
const monto = document.querySelector("#monto");
const orden = document.querySelector("#orden");
const estado = document.querySelector("#estado");
const listaEventos = document.querySelector(".lista_eventos");

let eventos = [];


buscar.value = new URLSearchParams(window.location.search).get("buscar") || "";


function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function agregarOpcion(selector, valor) {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = valor;
    selector.append(opcion);
}

function mostrarEventos() {
    listaEventos.textContent = "";
    const consulta = normalizar(buscar.value.trim());
    const hoy = fechaHoy();
    const mesActual = hoy.slice(0, 7);

    const limite = new Date();
    limite.setDate(limite.getDate() + 6);
    const finSemana = limite.toLocaleDateString("en-CA");

    if (periodo.value === "rango" && desde.value && hasta.value && desde.value > hasta.value) {
        estado.textContent = "La fecha inicial debe ser anterior o igual a la final.";
        return;
    }

    const resultados = [];
    const limitePrecio = Number(precio.value);
    for (const evento of eventos) {
        const texto = normalizar(`${evento.titulo} ${evento.categoria} ${evento.subcategoria} ${evento.ciudad} ${evento.palabrasClave || ""}`);
        if (!texto.includes(consulta)) continue;
        if (actividad.value && actividad.value !== evento.categoria) continue;
        if (ciudad.value && ciudad.value !== evento.ciudad) continue;
        if (zona.value && zona.value !== evento.zona) continue;
        if (limitePrecio < Number(precio.max) && evento.precioBs > limitePrecio) continue;
        if (periodo.value === "semana" && (evento.fecha < hoy || evento.fecha > finSemana)) continue;
        if (periodo.value === "mes" && (evento.fecha < hoy || evento.fecha.slice(0, 7) !== mesActual)) continue;
        if (periodo.value === "rango") {
            if (desde.value && evento.fecha < desde.value) continue;
            if (hasta.value && evento.fecha > hasta.value) continue;
        }
        resultados.push(evento);
    }

    resultados.sort((a, b) => {
        if (orden.value === "precio") return a.precioBs - b.precioBs;
        if (orden.value === "nombre") return a.titulo.localeCompare(b.titulo);
        if (a.fecha < hoy && b.fecha >= hoy) return 1;
        if (a.fecha >= hoy && b.fecha < hoy) return -1;
        return a.fecha.localeCompare(b.fecha);
    });

    for (const evento of resultados) {
        const tarjeta = crearTarjeta(evento, "");
        const acciones = tarjeta.querySelector(".acciones");

        if (evento.entradas) {
            const comprar = document.createElement("a");
            comprar.className = "boton secundario";
            comprar.href = evento.entradas;
            comprar.textContent = "Comprar";
            acciones.append(comprar);
        }

        const botonGuardar = document.createElement("button");
        botonGuardar.type = "button";
        botonGuardar.className = "secundario";
        botonGuardar.textContent = estaEnLista("otakumedia.agenda", evento.id) ? "Quitar de agenda" : "Guardar";
        botonGuardar.addEventListener("click", () => {
            if (estaEnLista("otakumedia.agenda", evento.id)) {
                quitarDeLista("otakumedia.agenda", evento.id);
                botonGuardar.textContent = "Guardar";
            } else {
                agregarALista("otakumedia.agenda", evento.id);
                botonGuardar.textContent = "Quitar de agenda";
            }
        });
        acciones.append(botonGuardar);

        listaEventos.append(tarjeta);
    }

    estado.textContent = resultados.length ? `${resultados.length} eventos encontrados` : "No se encontraron eventos.";
}

async function iniciar() {
    eventos = await cargarEventos("../data/eventos.json");

    const actividades = [];
    const ciudades = [];
    const zonas = [];
    for (const evento of eventos) {
        if (!actividades.includes(evento.categoria)) {
            actividades.push(evento.categoria);
            agregarOpcion(actividad, evento.categoria);
        }
        if (!ciudades.includes(evento.ciudad)) {
            ciudades.push(evento.ciudad);
            agregarOpcion(ciudad, evento.ciudad);
        }
        if (evento.zona && !zonas.includes(evento.zona)) {
            zonas.push(evento.zona);
            agregarOpcion(zona, evento.zona);
        }
    }

    buscar.addEventListener("input", mostrarEventos);
    orden.addEventListener("change", mostrarEventos);

    periodo.addEventListener("change", () => {
        rangoFechas.hidden = periodo.value !== "rango";
    });

    precio.addEventListener("input", () => {
        monto.textContent = precio.value === precio.max ? "Sin límite" : `Hasta Bs ${precio.value}`;
    });

    formulario.addEventListener("submit", envio => {
        envio.preventDefault();
        mostrarEventos();
    });

    mostrarEventos();
}

iniciar().catch(error => {
    estado.textContent = error.message;
});
