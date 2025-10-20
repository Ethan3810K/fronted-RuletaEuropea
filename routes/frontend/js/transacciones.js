document.addEventListener('DOMContentLoaded', () => {
    // Referencias a los elementos del DOM
    const saldoActual = document.getElementById('saldo-actual');
    const formDeposito = document.getElementById('form-deposito');
    const depositoMonto = document.getElementById('deposito-monto');
    const formRetiro = document.getElementById('form-retiro');
    const retiroMonto = document.getElementById('retiro-monto');
    const retiroBanco = document.getElementById('retiro-banco');
    const listaHistorial = document.getElementById('lista-historial');
    const noTransaccion = document.getElementById('no-transaccion');
    const modalContenedor = document.getElementById('modal-contenido-t');
    const modalTitulo = document.getElementById('modal-titulo');
    const modalMensaje = document.getElementById('modal-mensaje');
    const confirmarBtn = document.getElementById('confirmar-btn');
    const cancelarBtn = document.getElementById('cancelar-btn');
    const feedback = document.getElementById('feedback');

    // Estado de la aplicación
    let saldo = 0;
    const bancos = ['Banco de Chile', 'Banco Santander', 'Banco Estado', 'BCI', 'Scotiabank'];
    let historialTransacciones = [];
    let transaccionPendiente = null;

    // --- Funciones de almacenamiento ---
    const guardarEstado = () => {
        localStorage.setItem('saldo', saldo.toString());
        localStorage.setItem('historialTransacciones', JSON.stringify(historialTransacciones));
    };

    const cargarEstado = () => {
        const saldoGuardado = localStorage.getItem('saldo');
        const historialGuardado = localStorage.getItem('historialTransacciones');

        if (saldoGuardado !== null) {
            saldo = parseFloat(saldoGuardado);
        }
        if (historialGuardado !== null) {
            historialTransacciones = JSON.parse(historialGuardado);
        }
        actualizarUI();
    };

    // --- Funciones de actualización de UI ---
    const actualizarSaldoDisplay = () => {
        saldoActual.textContent = `$${saldo}`;
    };

    const actualizarHistorial = () => {
        listaHistorial.innerHTML = '';
        if (historialTransacciones.length === 0) {
            noTransaccion.style.display = 'block';
        } else {
            noTransaccion.style.display = 'none';
            historialTransacciones.forEach(transaccion => {
                const li = document.createElement('li');
                li.classList.add(transaccion.tipo);
                li.innerHTML = `
                    <span>${transaccion.tipo === 'deposito' ? 'Depósito' : 'Retiro'}: $${transaccion.monto}</span>
                    <span>Saldo: $${transaccion.saldoResultante}</span>`;
                listaHistorial.prepend(li);
            });
        }
    };

    const actualizarUI = () => {
        actualizarSaldoDisplay();
        actualizarHistorial();
    };

    // --- Funciones de Feedback y Modal ---
    const showFeedback = (message, type) => {
        feedback.textContent = message;
        feedback.className = `feedback ${type}`;
        feedback.style.display = 'block';
        setTimeout(() => {
            feedback.style.display = 'none';
        }, 3000);
    };

    const showModal = (type, amount) => {
        transaccionPendiente = { type, amount: parseFloat(amount) };
        if (type === 'deposito') {
            modalTitulo.textContent = 'Confirmar Depósito';
            modalMensaje.innerHTML = `¿Está seguro de que desea depositar la cantidad de <strong>$${amount}</strong>?`;
        } else if (type === 'retiro') {
            modalTitulo.textContent = 'Confirmar Retiro';
            modalMensaje.innerHTML = `¿Está seguro de que desea retirar la cantidad de <strong>$${amount}</strong> de su cuenta?`;
        }
        modalContenedor.style.display = 'flex';
    };

    const hideModal = () => {
        modalContenedor.style.display = 'none';
        transaccionPendiente = null;
    };

    // --- Funciones de Validación ---
    const limpiarErrores = () => {
        document.querySelectorAll('.form-group input, .form-group select').forEach(input => {
            input.classList.remove('error');
        });
    };

    // --- Llenar el select de bancos ---
    const llenarSelectBancos = () => {
        bancos.forEach(bankName => {
            const option = document.createElement('option');
            option.value = bankName.toLowerCase().replace(/\s/g, '-');
            option.textContent = bankName;
            retiroBanco.appendChild(option);
        });
    };

    // Formulario Deposito
    formDeposito.addEventListener('submit', (e) => {
        e.preventDefault();
        limpiarErrores();
        const nombre = document.getElementById('deposito-nombre');
        const tarjeta = document.getElementById('deposito-tarjeta');
        const fecha_expira = document.getElementById('deposito-expiracion');
        const cvv = document.getElementById('deposito-cvv');
        const monto = document.getElementById('deposito-monto');
        let isValid = true;

        if (nombre.value.trim() === '') {
            nombre.classList.add('error');
            isValid = false;
        }

        const numeroTarjetaLimpio = tarjeta.value.replace(/[^0-9]/g, '');
        if (numeroTarjetaLimpio.length !== 16) {
            tarjeta.classList.add('error');
            isValid = false;
        }

        const [mesStr, añoStr] = fecha_expira.value.split('/');
        const mes = parseInt(mesStr);
        const año = parseInt(añoStr);
        const fechaActual = new Date();
        const añoActual = fechaActual.getFullYear() % 100;
        const mesActual = fechaActual.getMonth() + 1;

        if (!mesStr || !añoStr || mesStr.length !== 2 || añoStr.length !== 2 ||
            isNaN(mes) || isNaN(año) ||
            mes < 1 || mes > 12 ||
            año < añoActual ||
            (año === añoActual && mes < mesActual)) {
            fecha_expira.classList.add('error');
            isValid = false;
        }

        if (!/^\d{3}$/.test(cvv.value)) {
            cvv.classList.add('error');
            isValid = false;
        }

        const montoValue = parseFloat(monto.value);
        if (isNaN(montoValue) || montoValue <= 0) {
            monto.classList.add('error');
            isValid = false;
        }

        if (isValid) {
            showModal('deposito', montoValue);
        }
    });

    // Formulario Retiro
    formRetiro.addEventListener('submit', (e) => {
        e.preventDefault();
        limpiarErrores();

        const nombre = document.getElementById('retiro-nombre');
        const cuenta = document.getElementById('retiro-cuenta');
        const banco = document.getElementById('retiro-banco');
        const monto = document.getElementById('retiro-monto');

        let isValid = true;

        if (nombre.value.trim() === '') {
            nombre.classList.add('error');
            isValid = false;
        }

        const numeroCuentaLimpio = cuenta.value.replace(/[^0-9]/g, '');
        if (numeroCuentaLimpio.length !== 16) {
            cuenta.classList.add('error');
            isValid = false;
        }

        if (banco.value === '') {
            banco.classList.add('error');
            isValid = false;
        }

        const montoValue = parseFloat(monto.value);
        if (isNaN(montoValue) || montoValue <= 0) {
            monto.classList.add('error');
            isValid = false;
        }

        if (montoValue > saldo) {
            monto.classList.add('error');
            showFeedback('Saldo insuficiente para realizar el retiro.', 'fail');
            isValid = false;
        }

        if (isValid) {
            showModal('retiro', montoValue);
        }
    });

    // Confirmar en el modal
    confirmarBtn.addEventListener('click', () => {
        if (!transaccionPendiente) return;

        if (transaccionPendiente.type === 'deposito') {
            saldo += transaccionPendiente.amount;
            historialTransacciones.push({
                tipo: 'deposito',
                monto: transaccionPendiente.amount,
                fecha: new Date().toISOString(),
                saldoResultante: saldo
            });
            showFeedback('Depósito realizado con éxito. ¡Gracias!', 'success');
            formDeposito.reset();
        } else if (transaccionPendiente.type === 'retiro') {
            saldo -= transaccionPendiente.amount;
            historialTransacciones.push({
                tipo: 'retiro',
                monto: transaccionPendiente.amount,
                fecha: new Date().toISOString(),
                saldoResultante: saldo
            });
            showFeedback('Retiro realizado con éxito.', 'success');
            formRetiro.reset();
        }
        actualizarUI();
        guardarEstado();
        transaccionPendiente = null;
        hideModal();
    });

    // Cancelar en el modal
    cancelarBtn.addEventListener('click', () => {
        hideModal();
        transaccionPendiente = null;
        showFeedback('Operación cancelada.', 'fail');
    });

    // --- Inicialización ---
    cargarEstado();
    llenarSelectBancos();
});