const estado = document.querySelector("#estado");
const detalle = document.querySelector("#detalle-evento");

async function cargarDetalle() {
    const id = new URLSearchParams(window.location.search).get("id");
    const eventos = await cargarEventos("../data/eventos.json");

    const evento = eventos.find(evento => evento.id === id);
    if (!evento) {
        estado.textContent = "Elige un evento desde el catálogo.";
        return;
    }

    document.title = `${evento.titulo} | OtakuMedia Bolivia`;
    document.querySelector("#categoria").textContent = `${evento.categoria} · ${evento.subcategoria}`;
    document.querySelector("#titulo").textContent = evento.titulo;

    const fechaHora = document.querySelector("#fecha-hora");
    fechaHora.dateTime = `${evento.fecha}T${evento.hora}`;
    fechaHora.textContent = `${evento.fecha} · ${evento.hora} · ${evento.ciudad}`;

    if (evento.demo) document.querySelector("#aviso-demo").hidden = false;

    document.querySelector("#descripcion").textContent = evento.descripcion;

    let ubicacion = evento.lugar;
    if (evento.direccion) ubicacion = evento.direccion;
    document.querySelector("#ubicacion").textContent = `${ubicacion} · ${evento.ciudad}`;

    document.querySelector("#entrada").textContent = textoPrecio(evento);

    let organizador = "Organización por anunciar";
    if (evento.organizador) organizador = evento.organizador;
    document.querySelector("#organizador").textContent = organizador;

    if (evento.cronograma) {
        for (const turno of evento.cronograma) {
            document.querySelector("#programa").innerHTML += `<li>${turno.hora} · ${turno.actividad}</li>`;
        }
    }
    if (evento.normas) {
        for (const norma of evento.normas) {
            document.querySelector("#normas").innerHTML += `<li>${norma}</li>`;
        }
    }


    if (evento.imagen) {
        document.querySelector(".foto-detalle").innerHTML = `<img src="../assets/img/${evento.imagen}" alt="">`;
    }

    const fotos = document.querySelector("#fotos");
    for (const foto of evento.galeria) {
        if (foto) {
            fotos.innerHTML += `<div class="espacio-imagen"><img src="../assets/img/${foto}" alt="Foto de ${evento.titulo}"></div>`;
        } else {
            fotos.innerHTML += '<div class="espacio-imagen vacio"></div>';
        }
    }

    const botonGuardar = document.querySelector("#guardar");
    const botonConfirmar = document.querySelector("#confirmar");

    function actualizarBotones() {
        botonGuardar.textContent = estaEnLista("otakumedia.agenda", evento.id)
            ? "Quitar de mi agenda"
            : "Guardar en mi agenda";
        botonConfirmar.textContent = estaEnLista("otakumedia.inscritos", evento.id)
            ? "Cancelar asistencia"
            : "Confirmar asistencia";
    }
    actualizarBotones();

 
    botonConfirmar.disabled = evento.fecha < fechaHoy();

    botonGuardar.addEventListener("click", () => {
        if (estaEnLista("otakumedia.agenda", evento.id)) {
            quitarDeLista("otakumedia.agenda", evento.id);
        } else {
            agregarALista("otakumedia.agenda", evento.id);
        }
        actualizarBotones();
        estado.textContent = "Agenda actualizada.";
    });

    botonConfirmar.addEventListener("click", () => {
        if (estaEnLista("otakumedia.inscritos", evento.id)) {
            quitarDeLista("otakumedia.inscritos", evento.id);
        } else {
            agregarALista("otakumedia.inscritos", evento.id);
        }
        actualizarBotones();
        estado.textContent = "Asistencia actualizada.";
    });


    document.querySelector("#compartir").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            estado.textContent = "Enlace copiado.";
        } catch (error) {
            estado.textContent = `Copia este enlace: ${window.location.href}`;
        }
    });


    const pestanas = document.querySelectorAll(".pestana");
    for (const boton of pestanas) {
        if (window.location.href.includes("&galeria=1")) {
            boton.className = boton.value === "galeria" ? "pestana activo" : "pestana secundario";
            document.querySelector("#" + boton.value).hidden = boton.value !== "galeria";
        }
        boton.addEventListener("click", () => {
            for (const otra of pestanas) {
                otra.className = otra === boton ? "pestana activo" : "pestana secundario";
                document.querySelector("#" + otra.value).hidden = otra !== boton;
            }
        });
    }

    estado.textContent = "";
    detalle.hidden = false;
}

cargarDetalle().catch(error => {
    estado.textContent = error.message;
});
