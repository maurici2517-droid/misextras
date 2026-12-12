
const PRECIO_DIA = 50;

const fecha = document.getElementById("fecha");
const observaciones = document.getElementById("observaciones");
const guardar = document.getElementById("guardar");
const lista = document.getElementById("listaRegistros");
const compartir = document.getElementById("compartir");

let registros = JSON.parse(
    localStorage.getItem("misExtras") || "[]"
);

// Establecer la fecha de hoy
const hoy = new Date();
fecha.value = hoy.getFullYear() + "-" +
    String(hoy.getMonth() + 1).padStart(2, "0") + "-" +
    String(hoy.getDate()).padStart(2, "0");

// Formato de dinero
function dinero(cantidad) {
    return cantidad.toLocaleString("es-ES", {
        style: "currency",
        currency: "EUR"
    });
}

// Formato de fecha
function formatoFecha(valor) {
    return valor.split("-").reverse().join("/");
}

// Guardar datos
function guardarDatos() {
    localStorage.setItem(
        "misExtras",
        JSON.stringify(registros)
    );

    mostrarRegistros();
}

// Registrar un día extra
guardar.addEventListener("click", function () {

    if (!fecha.value) {
        alert("Selecciona una fecha");
        return;
    }

    const duplicado = registros.some(
        registro => registro.fecha === fecha.value
    );

    if (duplicado) {
        alert("Este día ya está registrado");
        return;
    }

    const nuevoRegistro = {
        fecha: fecha.value,
        observaciones: observaciones.value.trim(),
        importe: PRECIO_DIA,
        pagado: false
    };

    registros.push(nuevoRegistro);

    guardarDatos();

    observaciones.value = "";

});

// Mostrar registros y calcular totales
function mostrarRegistros() {

    lista.innerHTML = "";

    let totalPendiente = 0;
    let totalCobrado = 0;

    registros.sort(
        (a, b) => b.fecha.localeCompare(a.fecha)
    );

    registros.forEach(function (registro, index) {

        if (registro.pagado) {
            totalCobrado += registro.importe;
        } else {
            totalPendiente += registro.importe;
        }

        const tarjeta = document.createElement("div");

        tarjeta.className = "registro-item";

        tarjeta.innerHTML = `
            <h3>${formatoFecha(registro.fecha)}</h3>

            <p>Importe: ${dinero(registro.importe)}</p>

            <p class="nota"></p>

            <p class="${registro.pagado ? "pagado" : "pendiente"}">
                ${registro.pagado ? "Cobrado" : "Pendiente de pago"}
            </p>

            <button class="btn-pagar"
                onclick="cambiarEstado(${index})">
                ${registro.pagado ? "Marcar pendiente" : "Marcar cobrado"}
            </button>

            <button class="btn-eliminar"
                onclick="eliminarRegistro(${index})">
                Eliminar
            </button>
        `;

        tarjeta.querySelector(".nota").textContent =
            registro.observaciones;

        lista.appendChild(tarjeta);

    });

    document.getElementById("totalPendiente").textContent =
        dinero(totalPendiente);

    document.getElementById("totalCobrado").textContent =
        dinero(totalCobrado);

    document.getElementById("totalDias").textContent =
        registros.length;

    if (registros.length === 0) {
        lista.textContent = "Todavía no hay días registrados.";
    }

}

// Cambiar estado de pago
function cambiarEstado(index) {

    registros[index].pagado = !registros[index].pagado;

    guardarDatos();

}

// Eliminar un registro
function eliminarRegistro(index) {

    if (confirm("¿Quieres eliminar este día extra?")) {

        registros.splice(index, 1);

        guardarDatos();

    }

}

// Compartir resumen
compartir.addEventListener("click", async function () {

    let mensaje = "RESUMEN DE DÍAS EXTRAS\n\n";

    let pendiente = 0;

    registros.forEach(function (registro) {

        mensaje += formatoFecha(registro.fecha) +
            " - " + dinero(registro.importe) +
            " - " + (registro.pagado ? "Cobrado" : "Pendiente") +
            "\n";

        if (!registro.pagado) {
            pendiente += registro.importe;
        }

    });

    mensaje += "\nTotal de días: " + registros.length;
    mensaje += "\nPendiente de cobrar: " + dinero(pendiente);

    if (navigator.share) {

        try {
            await navigator.share({
                title: "Mis días extras",
                text: mensaje
            });
        } catch (error) {
            if (error.name !== "AbortError") {
                alert(mensaje);
            }
        }

    } else {

        window.open(
            "https://wa.me/?text=" +
            encodeURIComponent(mensaje),
            "_blank"
        );

    }

});

// Mostrar los datos al abrir la aplicación
mostrarRegistros();

// Activar el funcionamiento sin Internet
if ("serviceWorker" in navigator) {

    navigator.serviceWorker.register("./sw.js")
        .then(() => {
            console.log("MisExtras: modo offline activado");
        })
        .catch(error => {
            console.error("Error del Service Worker:", error);
        });

}
