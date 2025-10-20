document.addEventListener('DOMContentLoaded', () => {
    const ruletaCirculo = document.getElementById('ruleta-circulo');
    const botonGirar = document.getElementById('boton-girar');
    const saldoDisplay = document.getElementById('saldo-disponible');
    const estadoJuegoDisplay = document.getElementById('estado-juego');
    const tableroApuestas = document.getElementById('tablero-apuestas');
    const modalApuesta = document.getElementById('modal-apuesta');
    const modalResultados = document.getElementById('modal-resultados');
    const btnConfirmarApuesta = document.getElementById('btn-confirmar-apuesta');
    const btnCancelarApuesta = document.getElementById('btn-cancelar-apuesta');
    const btnCerrarResultados = document.getElementById('btn-cerrar-resultados');
    const montoApuestaInput = document.getElementById('monto-apuesta');
   
    const numeros = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
    const colores = { 0: 'cero', 1: 'rojo', 2: 'negro', 3: 'rojo', 4: 'negro', 5: 'rojo', 6: 'negro', 7: 'rojo', 8: 'negro', 9: 'rojo', 10: 'negro', 11: 'negro', 12: 'rojo', 13: 'negro', 14: 'rojo', 15: 'negro', 16: 'rojo', 17: 'negro', 18: 'rojo', 19: 'rojo', 20: 'negro', 21: 'rojo', 22: 'negro', 23: 'rojo', 24: 'negro', 25: 'rojo', 26: 'negro', 27: 'rojo', 28: 'negro', 29: 'negro', 30: 'rojo', 31: 'negro', 32: 'rojo', 33: 'negro', 34: 'rojo', 35: 'negro', 36: 'rojo' };
    const anguloPorNumero = 360 / numeros.length;

    let saldo = JSON.parse(localStorage.getItem('saldo')) || 1000000;
    let historialNumeros = JSON.parse(localStorage.getItem('historialNumeros')) || [];
    let historialApuestas = JSON.parse(localStorage.getItem('historialApuestas')) || [];
    let apuestasActuales = {};
    let apuestaSeleccionada = null;
    let girando = false;

    function generarColoresRuleta() {
        const colorMap = { 'cero': '#2ecc71', 'rojo': '#c0392b', 'negro': '#2c3e50' };
        let gradientString = 'conic-gradient(';
        numeros.forEach((numero, index) => {
            const color = colorMap[colores[numero]];
            const anguloInicio = index * anguloPorNumero;
            const anguloFin = (index + 1) * anguloPorNumero;
            gradientString += `${color} ${anguloInicio}deg ${anguloFin}deg, `;
        });
        gradientString = gradientString.slice(0, -2) + ')';
        ruletaCirculo.style.background = gradientString;
    }

    function crearNumerosEnRuleta() {
        numeros.forEach((numero, index) => {
            const angulo = (index * anguloPorNumero) + (anguloPorNumero / 2);
            const numeroDiv = document.createElement('div');
            numeroDiv.classList.add('roulette-number');
            const numeroSpan = document.createElement('span');
            numeroSpan.textContent = numero;
            numeroDiv.style.transform = `rotate(${angulo}deg)`;
            numeroDiv.appendChild(numeroSpan);
            ruletaCirculo.appendChild(numeroDiv);
        });
    }

    function crearTablero() {
        let tbody = document.createElement('tbody');
        tbody.innerHTML += '<tr><td colspan="3" class="cero" data-tipo="numero" data-valor="0">0</td></tr>';
        for (let i = 1; i <= 36; i += 3) {
            tbody.innerHTML += `<tr>
                <td class="${colores[i]}" data-tipo="numero" data-valor="${i}">${i}</td>
                <td class="${colores[i+1]}" data-tipo="numero" data-valor="${i+1}">${i+1}</td>
                <td class="${colores[i+2]}" data-tipo="numero" data-valor="${i+2}">${i+2}</td>
            </tr>`;
        }
        tbody.innerHTML += `<tr>
            <td class="tipo-apuesta" data-tipo="rango" data-valor="1-18">1-18</td>
            <td class="tipo-apuesta" data-tipo="par" data-valor="par">PAR</td>
            <td class="tipo-apuesta" data-tipo="rojo" data-valor="rojo">ROJO</td>
        </tr>`;
        tbody.innerHTML += `<tr>
            <td class="tipo-apuesta" data-tipo="negro" data-valor="negro">NEGRO</td>
            <td class="tipo-apuesta" data-tipo="impar" data-valor="impar">IMPAR</td>
            <td class="tipo-apuesta" data-tipo="rango" data-valor="19-36">19-36</td>
        </tr>`;
        tableroApuestas.appendChild(tbody);
    }

    function actualizarUI() {
        saldoDisplay.textContent = `$ ${saldo.toLocaleString('es-CL')}`;
        const tablaHistorialNum = document.querySelector("#tabla-historial-numeros tbody");
        tablaHistorialNum.innerHTML = historialNumeros.map(h => `<tr><td>${h.numero}</td><td class="${h.color}">${h.color.toUpperCase()}</td></tr>`).join('');
        const tablaHistorialAp = document.querySelector("#tabla-historial-apuestas tbody");
        tablaHistorialAp.innerHTML = historialApuestas.map(h => `<tr><td>${h.tipo}</td><td>$${h.monto.toLocaleString('es-CL')}</td><td>${h.resultado}</td><td>${h.variacion > 0 ? '+' : ''} $${h.variacion.toLocaleString('es-CL')}</td></tr>`).join('');
    }
    
    function guardarEstado() {
        localStorage.setItem('saldo', JSON.stringify(saldo));
        localStorage.setItem('historialNumeros', JSON.stringify(historialNumeros));
        localStorage.setItem('historialApuestas', JSON.stringify(historialApuestas));
    }
   
    tableroApuestas.addEventListener('click', (e) => {
        if (girando) return;
        const celda = e.target.closest('td');
        if (!celda || !celda.dataset.tipo) return;
        apuestaSeleccionada = { tipo: celda.dataset.tipo, valor: celda.dataset.valor, celdaElemento: celda };
        document.getElementById('modal-titulo-apuesta').textContent = `Apostar a: ${apuestaSeleccionada.valor.toUpperCase()}`;
        document.getElementById('modal-saldo').textContent = `$ ${saldo.toLocaleString('es-CL')}`;
        modalApuesta.classList.remove('hidden');
    });

    btnConfirmarApuesta.addEventListener('click', () => {
        const monto = parseInt(montoApuestaInput.value);
        const totalApostado = Object.values(apuestasActuales).reduce((sum, ap) => sum + ap.monto, 0);
        if (isNaN(monto) || monto <= 0 || (monto + totalApostado) > saldo) {
            alert("Monto inválido o saldo insuficiente para cubrir todas las apuestas.");
            return;
        }
        const idApuesta = `${apuestaSeleccionada.tipo}_${apuestaSeleccionada.valor}`;
        apuestasActuales[idApuesta] = { ...apuestaSeleccionada, monto: monto };
        apuestaSeleccionada.celdaElemento.classList.add('apuesta-activa');
        actualizarUI();
        modalApuesta.classList.add('hidden');
        montoApuestaInput.value = '';
    });

    btnCancelarApuesta.addEventListener('click', () => modalApuesta.classList.add('hidden'));

    botonGirar.addEventListener('click', () => {
        const totalApostado = Object.values(apuestasActuales).reduce((sum, ap) => sum + ap.monto, 0);
        if (girando || Object.keys(apuestasActuales).length === 0) return;
        if (totalApostado > saldo) {
            alert("Partida inválida: El saldo actual no cubre las apuestas realizadas.");
            reiniciarMesa();
            return;
        }
        girando = true;
        saldo -= totalApostado;
        estadoJuegoDisplay.textContent = '¡La ruleta está girando!';
        botonGirar.disabled = true;

        const indiceAleatorio = Math.floor(Math.random() * numeros.length);
        const numeroGanador = numeros[indiceAleatorio];
        const anguloBase = indiceAleatorio * anguloPorNumero;
        const vueltasExtra = 5 * 360;
        const anguloFinal = vueltasExtra + anguloBase;
        const duracion = Math.random() * 4 + 3;

        ruletaCirculo.style.transitionDuration = `${duracion}s`;
        ruletaCirculo.style.transform = `rotate(${anguloFinal}deg)`;
        setTimeout(() => procesarResultados(numeroGanador), duracion * 1000 + 500);
    });

    function procesarResultados(numeroGanador) {
        const colorGanador = colores[numeroGanador];
        let gananciaTotal = 0;
        let desgloseHtml = '';

        for (const id in apuestasActuales) {
            const apuesta = apuestasActuales[id];
            let gano = false;
            if (numeroGanador !== 0) {
                const num = numeroGanador;
                if (apuesta.tipo === 'numero' && apuesta.valor == num) gano = true;
                if (apuesta.tipo === 'rojo' && colorGanador === 'rojo') gano = true;
                if (apuesta.tipo === 'negro' && colorGanador === 'negro') gano = true;
                if (apuesta.tipo === 'par' && num % 2 === 0) gano = true;
                if (apuesta.tipo === 'impar' && num % 2 !== 0) gano = true;
                if (apuesta.tipo === 'rango' && apuesta.valor === '1-18' && num >= 1 && num <= 18) gano = true;
                if (apuesta.tipo === 'rango' && apuesta.valor === '19-36' && num >= 19 && num <= 36) gano = true;
            }
            const pago = gano ? apuesta.monto * 2 : 0;
            gananciaTotal += pago;
            const variacion = pago - apuesta.monto;
            desgloseHtml += `<p>Apuesta a ${apuesta.valor}: ${gano ? 'Ganó' : 'Perdió'} (${variacion > 0 ? '+' : ''}$${variacion.toLocaleString('es-CL')})</p>`;
            historialApuestas.unshift({ tipo: apuesta.valor, monto: apuesta.monto, resultado: gano ? 'Ganó' : 'Perdió', variacion: variacion });
        }
        saldo += gananciaTotal;
        document.getElementById('numero-ganador-modal').textContent = `${numeroGanador} (${colorGanador.toUpperCase()})`;
        document.getElementById('desglose-apuestas-modal').innerHTML = desgloseHtml;
        modalResultados.classList.remove('hidden');
       
        historialNumeros.unshift({ numero: numeroGanador, color: colorGanador });
        if (historialNumeros.length > 5) historialNumeros.pop();
        if (historialApuestas.length > 5) historialApuestas.pop();
        guardarEstado();
    }

    btnCerrarResultados.addEventListener('click', () => {
        modalResultados.classList.add('hidden');
        reiniciarMesa();
    });

    function reiniciarMesa() {
        apuestasActuales = {};
        document.querySelectorAll('.apuesta-activa').forEach(el => el.classList.remove('apuesta-activa'));
        girando = false;
        estadoJuegoDisplay.textContent = 'Recibiendo apuestas...';
        botonGirar.disabled = false;
        actualizarUI();
    }

    generarColoresRuleta();
    crearNumerosEnRuleta();
    crearTablero();
    actualizarUI();
});