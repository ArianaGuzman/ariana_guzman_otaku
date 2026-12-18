const nombre = document.querySelector("#nombre");
const descripcion = document.querySelector("#descripcion");
const intereses = document.querySelector("#intereses");
const ciudad = document.querySelector("#ciudad");
const botonGuardar = document.querySelector("#guardar-perfil");
const estado = document.querySelector("#estado");

const perfilGuardado = JSON.parse(localStorage.getItem("otakumedia.perfil"));
if (perfilGuardado) {
    nombre.value = perfilGuardado.nombre;
    descripcion.value = perfilGuardado.descripcion;
    intereses.value = perfilGuardado.intereses;
    ciudad.value = perfilGuardado.ciudad;
}

botonGuardar.addEventListener("click", () => {
    if (nombre.value.trim() === "") {
        estado.textContent = "Escribe un nombre de perfil.";
        return;
    }

    const perfil = {
        nombre: nombre.value.trim(),
        descripcion: descripcion.value.trim(),
        intereses: intereses.value.trim(),
        ciudad: ciudad.value
    };
    localStorage.setItem("otakumedia.perfil", JSON.stringify(perfil));
    nombre.value = perfil.nombre;
    estado.textContent = "Perfil guardado.";
});
